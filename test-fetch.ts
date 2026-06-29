async function run() {
  try {
    const res = await fetch('http://localhost:3000/api/profile/admin');
    const data = await res.json();
    console.log("Status:", res.status);
    console.log("Data:", data);
  } catch (err) {
    console.error(err);
  }
}
run();
