var searchData=
[
  ['get_0',['get',['../users_8js.html#a5be80babe814a24b139c2c0b23b2acc2',1,'get(&quot;/&quot;, async(req, res)=&gt; { try { const result=await pool.query(&quot;SELECT usuario.id, usuario.nombre, email, created_at, rol.nombre AS rol FROM usuario JOIN rol ON usuario.rol_id = rol.id Order by id ASC;&quot;);res.json(result.rows);} catch(err) { console.error(err);res.status(500).json({ error:&quot;Error al obtener usuarios&quot; });} }):&#160;users.js'],['../users_8js.html#ac8d98ceea580756c2671c47b25b0ddab',1,'get(&quot;/roles&quot;, async(req, res)=&gt; { try { const result=await pool.query(&quot;SELECT * FROM rol ORDER BY id ASC&quot;);res.json(result.rows);} catch(err) { console.error(&quot;Error al obtener roles:&quot;, err);res.status(500).json({ error:&quot;Error al obtener roles&quot; });} }):&#160;users.js']]],
  ['graph_1',['Graph',['../Graph_8jsx.html#a58cde72bc608c87bf0c39c5d276592fd',1,'Graph.jsx']]],
  ['graph_2ejsx_2',['Graph.jsx',['../Graph_8jsx.html',1,'']]]
];
