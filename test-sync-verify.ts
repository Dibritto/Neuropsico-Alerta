async function run() {
  try {
    // 1. Login
    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'neuro2026' })
    });
    const loginData = await loginRes.json();
    const adminToken = loginData.token;

    // 2. Update Profile
    await fetch('http://localhost:3000/api/admin/profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        nome: 'Dra. Marina Silva NOVA',
        especialidade: 'Neuropsicopedagoga NOVA',
        avatar: null, telefone: null, bio: null, instagram: null, linkedin: null
      })
    });

    // 3. Fetch products
    const prodsRes = await fetch('http://localhost:3000/api/products');
    const prods = await prodsRes.json();
    console.log("Products:", JSON.stringify(prods, null, 2));
  } catch(e) {
    console.error(e);
  }
}
run();
