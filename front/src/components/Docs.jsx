import React from 'react';

function Docs() {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh',
      paddingTop: '80px', 
      boxSizing: 'border-box'
    }}>

      <div style={{ flex: 1, position: 'relative', width: '100%' }}>
        <iframe
          src="/doxygen-static/html/index.html"
          title="Documentación Doxygen"
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block'
          }}
        />
      </div>
    </div>
  );
}

export default Docs;