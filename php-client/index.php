<?php
$translatedText = "";
$errorMessage = "";
$inputText = $_POST['text'] ?? '';
$sourceLang = $_POST['sourceLang'] ?? 'English';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty(trim($inputText))) {
    $apiUrl = "http://localhost:8080/api/translator/translate";
    $username = "admin";
    $password = "darija123";

    $payload = json_encode([
        "text" => trim($inputText),
        "sourceLang" => $sourceLang
    ]);

    $ch = curl_init($apiUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $payload);
    curl_setopt($ch, CURLOPT_USERPWD, "$username:$password");
    curl_setopt($ch, CURLOPT_TIMEOUT, 30);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "Content-Type: application/json",
        "Accept: application/json"
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    if (curl_errno($ch)) {
        $errorMessage = "cURL Error: " . curl_error($ch);
    } else {
        $data = json_decode($response, true);
        if ($httpCode === 200 && isset($data['translatedText'])) {
            $translatedText = $data['translatedText'];
        } else {
            $errorMessage = $data['error'] ?? "HTTP Error ($httpCode): " . $response;
        }
    }
    curl_close($ch);
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Darija Translator - PHP Client</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #f4f6f9;
            display: flex;
            justify-content: center;
            padding: 40px 16px;
        }
        .card {
            background: #ffffff;
            width: 100%;
            max-width: 540px;
            padding: 24px;
            border-radius: 10px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
            border-top: 5px solid #c1272d;
        }
        h2 {
            margin-top: 0;
            color: #006233;
        }
        label {
            display: block;
            font-weight: 600;
            margin: 14px 0 6px;
        }
        select, textarea, button {
            width: 100%;
            box-sizing: border-box;
            padding: 10px;
            border-radius: 6px;
            font-size: 15px;
        }
        select, textarea {
            border: 1px solid #ced4da;
        }
        textarea {
            min-height: 110px;
            resize: vertical;
        }
        button {
            margin-top: 16px;
            background: #006233;
            color: #fff;
            border: none;
            font-weight: bold;
            cursor: pointer;
        }
        button:hover {
            background: #004d28;
        }
        .output {
            margin-top: 20px;
            padding: 14px;
            background: #f8f9fa;
            border-left: 4px solid #006233;
            border-radius: 6px;
            white-space: pre-wrap;
            font-size: 16px;
        }
        .error {
            margin-top: 16px;
            padding: 12px;
            background: #f8d7da;
            color: #842029;
            border-radius: 6px;
        }
    </style>
</head>
<body>
<div class="card">
    <h2>Darija Translator (PHP Web Client)</h2>
    <form method="POST">
        <label for="sourceLang">Source Language</label>
        <select name="sourceLang" id="sourceLang">
            <option value="English" <?php echo $sourceLang === 'English' ? 'selected' : ''; ?>>English</option>
            <option value="French" <?php echo $sourceLang === 'French' ? 'selected' : ''; ?>>French</option>
            <option value="Spanish" <?php echo $sourceLang === 'Spanish' ? 'selected' : ''; ?>>Spanish</option>
            <option value="Standard Arabic" <?php echo $sourceLang === 'Standard Arabic' ? 'selected' : ''; ?>>Standard Arabic</option>
        </select>

        <label for="text">Text to Translate</label>
        <textarea name="text" id="text" placeholder="Enter text to translate into Darija..." required><?php echo htmlspecialchars($inputText); ?></textarea>

        <button type="submit">Translate to Darija</button>
    </form>

    <?php if ($errorMessage): ?>
        <div class="error"><?php echo htmlspecialchars($errorMessage); ?></div>
    <?php endif; ?>

    <?php if ($translatedText): ?>
        <label>Moroccan Darija Translation:</label>
        <div class="output"><?php echo htmlspecialchars($translatedText); ?></div>
    <?php endif; ?>
</div>
</body>
</html>