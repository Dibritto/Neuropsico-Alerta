async function run() {
  try {
    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'password' })
    });
    let loginData = await loginRes.json();
    if (!loginRes.ok) {
        // try the default password
        const loginRes2 = await fetch('http://localhost:3000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: 'admin', password: 'neuro2026' })
        });
        loginData = await loginRes2.json();
    }
    
    console.log("Login res:", loginData);
    const adminToken = loginData.token;

    const res = await fetch('http://localhost:3000/api/admin/profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        nome: 'Dra. Marina Silva Update',
        avatar: 'https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?q=80&w=300',
        telefone: '(11) 99999-9999',
        bio: 'Teste de bio. This is a very long bio that I wrote for myself.',
        especialidade: 'Neuropsicopedagoga Update',
        instagram: 'marina_neuro',
        linkedin: 'marina-silva',
        nivel: 'admin'
      })
    });
    console.log("Update res status:", res.status);
    console.log("Update res body:", await res.json());

    // check if public profile returns this
    const publicRes = await fetch('http://localhost:3000/api/profile/admin');
    console.log("Public profile:", await publicRes.json());
  } catch(e) {
    console.error(e);
  }
}
run();
