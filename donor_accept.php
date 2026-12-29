<?php

require_once __DIR__ . "/db.php";

/*
====================================================
GET DONOR ID
====================================================
*/

$donor_id = isset($_GET['donor_id']) ? (int)$_GET['donor_id'] : 0;

if ($donor_id <= 0) {
    die("Invalid donor.");
}

/*
====================================================
CHECK DONOR
====================================================
*/

try {
    $stmt = $pdo->prepare("SELECT id, name, available, next_available_at FROM donors WHERE id = :id");
    $stmt->execute(['id' => $donor_id]);
    $donor = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$donor) {
        die("Donor not found.");
    }

    /*
    ====================================================
    START 3-MONTH COOLDOWN (PostgreSQL PDO)
    ====================================================
    */

    $sql = "
        UPDATE donors
        SET
            accepted_at = NOW(),
            next_available_at = NOW() + INTERVAL '3 months',
            available = 0
        WHERE id = :id
        RETURNING next_available_at
    ";

    $upStmt = $pdo->prepare($sql);
    $upStmt->execute(['id' => $donor_id]);
    $next_available = $upStmt->fetchColumn();

    if (!$next_available) {
        $next_available = date('Y-m-d H:i:s', strtotime('+3 months'));
    }

} catch (PDOException $e) {
    error_log("Donor Accept Error: " . $e->getMessage());
    die("Unable to update donor status. Please try again later.");
}

?>

<!DOCTYPE html>

<html lang="en">

<head>

<meta charset="UTF-8">

<meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
>

<title>Donor Accepted</title>


<style>

body {

    margin: 0;

    font-family: Arial, sans-serif;

    background: #f5f7fa;

    display: flex;

    justify-content: center;

    align-items: center;

    min-height: 100vh;

}


.card {

    background: white;

    width: 90%;

    max-width: 500px;

    padding: 35px;

    border-radius: 15px;

    text-align: center;

    box-shadow:
        0 5px 20px rgba(0,0,0,0.15);

}


h1 {

    color: #1b7a35;

}


.date {

    background: #f1f8f3;

    padding: 15px;

    border-radius: 8px;

    margin: 20px 0;

    font-weight: bold;

}


a {

    display: inline-block;

    margin-top: 15px;

    padding: 12px 20px;

    background: #c1121f;

    color: white;

    text-decoration: none;

    border-radius: 7px;

}

</style>

</head>


<body>


<div class="card">


<h1>
✅ Donor Accepted
</h1>


<p>

<strong>
<?php echo htmlspecialchars($donor['name']); ?>
</strong>

has accepted the blood request.

</p>


<p>

The donor has been temporarily removed
from blood availability.

</p>


<div class="date">

Next available:

<br><br>

<?php

echo date(
    "d M Y, h:i A",
    strtotime($next_available)
);

?>

</div>


<p>

The 3-month cooldown started automatically
from the acceptance time.

</p>


<a href="blood.html">

Search Another Donor

</a>


</div>


</body>

</html>