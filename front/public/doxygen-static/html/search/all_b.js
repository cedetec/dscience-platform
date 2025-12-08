var searchData=
[
  ['pacientes_0',['Pacientes',['../Pacientes_8jsx.html#a0400663523ec9128c6c360903739b433',1,'Pacientes.jsx']]],
  ['pacientes_2ejsx_1',['Pacientes.jsx',['../Pacientes_8jsx.html',1,'']]],
  ['pool_2',['pool',['../postgres_8js.html#ab17dc81184148856e672178a28ffb5fc',1,'postgres.js']]],
  ['post_3',['post',['../auth_8js.html#aa13ec806b60e7494bebfd1951092117c',1,'post(&quot;/login&quot;, async(req, res)=&gt; { const { email, password }=req.body;try { const result=await pool.query(&quot;SELECT * FROM usuario WHERE email = $1&quot;, [email]);if(result.rows.length===0) { return res.status(404).json({ ok:false, msg:&quot;Usuario no encontrado&quot; });} const user=result.rows[0];if(user.password !==password) { return res.status(401).json({ ok:false, msg:&quot;Contraseña incorrecta&quot; });} res.json({ ok:true, msg:&quot;Login exitoso&quot;, user:{ id:user.id, nombre:user.nombre, email:user.email, rol_id:user.rol_id, }, });} catch(err) { console.error(&quot;Error en login:&quot;, err);res.status(500).json({ ok:false, msg:&quot;Error interno del servidor&quot; });} }):&#160;auth.js'],['../users_8js.html#aeafca9e1c9770b62cc0eb3f668649e8c',1,'post(&quot;/&quot;, async(req, res)=&gt; { const { nombre, rol }=req.body;try { const result=await pool.query(&quot;INSERT INTO usuario (id, nombre, email, rol_id) VALUES ($1, $2) RETURNING *&quot;, [nombre, rol]);res.status(201).json(result.rows[0]);} catch(err) { console.error(err);res.status(500).json({ error:&quot;Error al crear usuario&quot; });} }):&#160;users.js']]],
  ['postgres_2ejs_4',['postgres.js',['../postgres_8js.html',1,'']]],
  ['prediccion_5',['Prediccion',['../Prediccion_8jsx.html#aec540fde353c113f85cbc2baf9f90a18',1,'Prediccion.jsx']]],
  ['prediccion_2ejsx_6',['Prediccion.jsx',['../Prediccion_8jsx.html',1,'']]]
];
