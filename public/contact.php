<?php
/**
 * Gomez Leon — contact form handler for Hostinger.
 *
 * Sends each inquiry by email and keeps a private backup copy in forms-data/ (blocked from the web).
 * Settings: edit the constants below, or create forms-data/config.php that defines them first
 * (that file is never overwritten by deploys).
 */

declare(strict_types=1);

$configFile = __DIR__ . '/forms-data/config.php';
if (is_readable($configFile)) {
    require $configFile;
}
defined('GL_FORM_TO') || define('GL_FORM_TO', 'info@gomezleon.com');          // Inbox that receives inquiries
defined('GL_FORM_FROM') || define('GL_FORM_FROM', 'no-reply@gomezleon.com');  // Must be an address on the site's domain
defined('GL_FORM_SUBJECT') || define('GL_FORM_SUBJECT', 'New inquiry — gomezleon.com');
defined('GL_FORM_LOG') || define('GL_FORM_LOG', true);                        // Keep a CSV backup in forms-data/
defined('GL_MIN_SECONDS') || define('GL_MIN_SECONDS', 3);                     // Spam guard: minimum time to fill the form

$wantsJson = isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false;

function gl_respond(bool $ok, string $message, bool $wantsJson): void
{
    if ($wantsJson) {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code($ok ? 200 : 422);
        echo json_encode(['ok' => $ok, 'message' => $message]);
    } else {
        header('Location: /contact/?status=' . ($ok ? 'sent' : 'error') . '#form', true, 303);
    }
    exit;
}

function gl_clean(string $key, int $max): string
{
    $value = isset($_POST[$key]) ? (string) $_POST[$key] : '';
    $value = trim(str_replace(["\r\n", "\r"], "\n", $value));
    return mb_substr($value, 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /contact/', true, 303);
    exit;
}

// Spam guards: hidden field must be empty and the form must not be submitted instantly.
$honeypot = gl_clean('website', 200);
$started = (int) gl_clean('started', 20);
if ($honeypot !== '' || ($started > 0 && (time() * 1000 - $started) < GL_MIN_SECONDS * 1000)) {
    gl_respond(true, 'Thank you.', $wantsJson); // silently accept bots
}

$name = gl_clean('name', 120);
$email = gl_clean('email', 160);
$type = gl_clean('project_type', 60);
$location = gl_clean('location', 160);
$message = gl_clean('message', 5000);

$allowedTypes = ['Hospitality Project', 'Residential Project', 'Other / Not Sure'];
if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $name . $email)) {
    gl_respond(false, 'Please add your name, a valid email and a short message.', $wantsJson);
}
if (!in_array($type, $allowedTypes, true)) {
    $type = 'Other / Not Sure';
}

$body = "New inquiry from gomezleon.com\n\n"
    . "Name: {$name}\n"
    . "Email: {$email}\n"
    . "Project type: {$type}\n"
    . "Property location: " . ($location !== '' ? $location : '—') . "\n\n"
    . "Message:\n{$message}\n\n"
    . '— Sent ' . gmdate('Y-m-d H:i') . " UTC from " . ($_SERVER['HTTP_HOST'] ?? 'site') . "\n";

$headers = [
    'From: Gomez Leon Website <' . GL_FORM_FROM . '>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'Content-Type: text/plain; charset=UTF-8',
    'X-Mailer: gomezleon-site',
];
$subject = '=?UTF-8?B?' . base64_encode(GL_FORM_SUBJECT . ' · ' . $type) . '?=';
$sent = @mail(GL_FORM_TO, $subject, $body, implode("\r\n", $headers), '-f' . GL_FORM_FROM);

if (GL_FORM_LOG) {
    $dir = __DIR__ . '/forms-data';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
        @file_put_contents($dir . '/.htaccess', "Require all denied\n");
        @file_put_contents($dir . '/index.html', '');
    }
    $fh = @fopen($dir . '/inquiries.csv', 'ab');
    if ($fh) {
        $row = array_map(static fn($v) => preg_match('/^[=+\-@]/', (string) $v) ? "'" . $v : $v, [$name, $email, $type, $location, $message]);
        fputcsv($fh, array_merge([gmdate('c')], $row, [$sent ? 'emailed' : 'email-failed']));
        fclose($fh);
    }
}

if (!$sent && !GL_FORM_LOG) {
    gl_respond(false, 'We could not send your message. Please email info@gomezleon.com or call 305-491-8486.', $wantsJson);
}
gl_respond(true, 'Thank you. Your message has been received.', $wantsJson);
