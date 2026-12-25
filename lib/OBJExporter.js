// OBJExporter - Three.js exporter for OBJ format
// This is a simplified adapter - uses the page's Three.js instance

(function() {
  'use strict';
  
  if (typeof THREE === 'undefined') {
    console.error('[3D Model Exporter] THREE is not defined. OBJExporter requires Three.js to be loaded on the page.');
    return;
  }

  /**
   * OBJExporter - Export Three.js scenes/objects to OBJ format
   */
  class OBJExporter {
    parse(object) {
      let output = '';
      
      let indexVertex = 0;
      let indexVertexUvs = 0;
      let indexNormals = 0;
      
      const vertex = new THREE.Vector3();
      const normal = new THREE.Vector3();
      const uv = new THREE.Vector2();
      
      const faces = [];
      
      output += '# Exported by 3D Model Exporter\n';
      output += '# www.3dmodelexporter.extension\n\n';

      object.traverse((child) => {
        if (child.isMesh) {
          const mesh = child;
          const geometry = mesh.geometry;
          
          if (!geometry) return;
          
          const vertices = geometry.attributes.position;
          const normals = geometry.attributes.normal;
          const uvs = geometry.attributes.uv;
          const indices = geometry.index;
          
          output += `o ${mesh.name || 'mesh'}\n`;
          
          // Vertices
          if (vertices) {
            for (let i = 0; i < vertices.count; i++) {
              vertex.fromBufferAttribute(vertices, i);
              vertex.applyMatrix4(mesh.matrixWorld);
              output += `v ${vertex.x} ${vertex.y} ${vertex.z}\n`;
            }
          }
          
          // UVs
          if (uvs) {
            for (let i = 0; i < uvs.count; i++) {
              uv.fromBufferAttribute(uvs, i);
              output += `vt ${uv.x} ${uv.y}\n`;
            }
          }
          
          // Normals
          if (normals) {
            const normalMatrix = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
            
            for (let i = 0; i < normals.count; i++) {
              normal.fromBufferAttribute(normals, i);
              normal.applyMatrix3(normalMatrix).normalize();
              output += `vn ${normal.x} ${normal.y} ${normal.z}\n`;
            }
          }
          
          // Faces
          if (indices) {
            for (let i = 0; i < indices.count; i += 3) {
              const a = indices.getX(i) + 1 + indexVertex;
              const b = indices.getX(i + 1) + 1 + indexVertex;
              const c = indices.getX(i + 2) + 1 + indexVertex;
              
              if (uvs && normals) {
                const uvA = indices.getX(i) + 1 + indexVertexUvs;
                const uvB = indices.getX(i + 1) + 1 + indexVertexUvs;
                const uvC = indices.getX(i + 2) + 1 + indexVertexUvs;
                
                const nA = indices.getX(i) + 1 + indexNormals;
                const nB = indices.getX(i + 1) + 1 + indexNormals;
                const nC = indices.getX(i + 2) + 1 + indexNormals;
                
                output += `f ${a}/${uvA}/${nA} ${b}/${uvB}/${nB} ${c}/${uvC}/${nC}\n`;
              } else if (uvs) {
                const uvA = indices.getX(i) + 1 + indexVertexUvs;
                const uvB = indices.getX(i + 1) + 1 + indexVertexUvs;
                const uvC = indices.getX(i + 2) + 1 + indexVertexUvs;
                
                output += `f ${a}/${uvA} ${b}/${uvB} ${c}/${uvC}\n`;
              } else if (normals) {
                const nA = indices.getX(i) + 1 + indexNormals;
                const nB = indices.getX(i + 1) + 1 + indexNormals;
                const nC = indices.getX(i + 2) + 1 + indexNormals;
                
                output += `f ${a}//${nA} ${b}//${nB} ${c}//${nC}\n`;
              } else {
                output += `f ${a} ${b} ${c}\n`;
              }
            }
          } else if (vertices) {
            // Non-indexed geometry
            for (let i = 0; i < vertices.count; i += 3) {
              const a = i + 1 + indexVertex;
              const b = i + 2 + indexVertex;
              const c = i + 3 + indexVertex;
              
              if (uvs && normals) {
                const uvA = i + 1 + indexVertexUvs;
                const uvB = i + 2 + indexVertexUvs;
                const uvC = i + 3 + indexVertexUvs;
                
                const nA = i + 1 + indexNormals;
                const nB = i + 2 + indexNormals;
                const nC = i + 3 + indexNormals;
                
                output += `f ${a}/${uvA}/${nA} ${b}/${uvB}/${nB} ${c}/${uvC}/${nC}\n`;
              } else if (uvs) {
                const uvA = i + 1 + indexVertexUvs;
                const uvB = i + 2 + indexVertexUvs;
                const uvC = i + 3 + indexVertexUvs;
                
                output += `f ${a}/${uvA} ${b}/${uvB} ${c}/${uvC}\n`;
              } else if (normals) {
                const nA = i + 1 + indexNormals;
                const nB = i + 2 + indexNormals;
                const nC = i + 3 + indexNormals;
                
                output += `f ${a}//${nA} ${b}//${nB} ${c}//${nC}\n`;
              } else {
                output += `f ${a} ${b} ${c}\n`;
              }
            }
          }
          
          // Update indices
          if (vertices) indexVertex += vertices.count;
          if (uvs) indexVertexUvs += uvs.count;
          if (normals) indexNormals += normals.count;
          
          output += '\n';
        }
      });
      
      return output;
    }
  }

  // Export to global scope
  window.OBJExporter = OBJExporter;
  THREE.OBJExporter = OBJExporter;
  
  console.log('[3D Model Exporter] OBJExporter loaded');
})();
