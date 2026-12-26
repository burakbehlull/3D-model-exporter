// GLTFExporter - Three.js exporter for GLTF format
// This is a simplified adapter - uses the page's Three.js instance

(function() {
  'use strict';
  
  if (typeof THREE === 'undefined') {
    console.error('[3D Model Exporter] THREE is not defined. GLTFExporter requires Three.js to be loaded on the page.');
    return;
  }

  /**
   * GLTFExporter - Export Three.js scenes/objects to GLTF/GLB format
   */
  class GLTFExporter {
    constructor() {
      this.pluginCallbacks = [];
    }

    parse(input, onCompleted, onError, options = {}) {
      const binary = options.binary !== undefined ? options.binary : false;
      const trs = options.trs !== undefined ? options.trs : false;
      const onlyVisible = options.onlyVisible !== undefined ? options.onlyVisible : true;
      const truncateDrawRange = options.truncateDrawRange !== undefined ? options.truncateDrawRange : true;
      const maxTextureSize = options.maxTextureSize !== undefined ? options.maxTextureSize : Infinity;

      try {
        const json = {
          asset: {
            version: '2.0',
            generator: '3D Model Exporter GLTFExporter'
          }
        };

        const buffers = [];
        const outputJSON = {
          asset: json.asset
        };

        // Process input
        const objects = [];
        
        if (input instanceof THREE.Scene || input instanceof THREE.Object3D) {
          input.traverse((object) => {
            if (onlyVisible && !object.visible) return;
            objects.push(object);
          });
        } else if (Array.isArray(input)) {
          input.forEach(obj => {
            if (obj instanceof THREE.Object3D) {
              obj.traverse((object) => {
                if (onlyVisible && !object.visible) return;
                objects.push(object);
              });
            }
          });
        } else {
          objects.push(input);
        }

        // Process scenes
        const scenes = [];
        const nodes = [];
        const meshes = [];
        const materials = [];
        const textures = [];
        const accessors = [];
        const bufferViews = [];

        // Create scene
        const sceneNode = { nodes: [] };
        
        objects.forEach((object, index) => {
          if (object.isMesh || object.isLine || object.isPoints) {
            const nodeIndex = nodes.length;
            sceneNode.nodes.push(nodeIndex);
            
            const node = { name: object.name || `node_${index}` };
            
            // Add transform
            if (object.position && !object.position.equals(new THREE.Vector3(0, 0, 0))) {
              node.translation = object.position.toArray();
            }
            if (object.rotation) {
              const q = new THREE.Quaternion().setFromEuler(object.rotation);
              node.rotation = q.toArray();
            }
            if (object.scale && !object.scale.equals(new THREE.Vector3(1, 1, 1))) {
              node.scale = object.scale.toArray();
            }
            
            // Add mesh
            if (object.isMesh && object.geometry) {
              node.mesh = meshes.length;
              meshes.push(this.processMesh(object, accessors, bufferViews, buffers, materials));
            }
            
            nodes.push(node);
          }
        });

        scenes.push(sceneNode);

        // Build output JSON
        outputJSON.scenes = scenes;
        outputJSON.scene = 0;
        
        if (nodes.length > 0) outputJSON.nodes = nodes;
        if (meshes.length > 0) outputJSON.meshes = meshes;
        if (accessors.length > 0) outputJSON.accessors = accessors;
        if (bufferViews.length > 0) outputJSON.bufferViews = bufferViews;
        if (materials.length > 0) outputJSON.materials = materials;
        if (textures.length > 0) outputJSON.textures = textures;

        // Combine buffers
        let totalBufferSize = 0;
        buffers.forEach(buf => {
          totalBufferSize += buf.byteLength;
        });

        const finalBuffer = new ArrayBuffer(totalBufferSize);
        const finalBufferView = new Uint8Array(finalBuffer);
        let offset = 0;

        buffers.forEach(buf => {
          finalBufferView.set(new Uint8Array(buf), offset);
          offset += buf.byteLength;
        });

        if (totalBufferSize > 0) {
          outputJSON.buffers = [{
            byteLength: totalBufferSize
          }];
        }

        // Output
        if (binary) {
          // GLB format
          const jsonString = JSON.stringify(outputJSON);
          const jsonBuffer = this.stringToArrayBuffer(jsonString);
          const jsonPadded = this.getPaddedArrayBuffer(jsonBuffer);
          
          const totalSize = 12 + 8 + jsonPadded.byteLength + (finalBuffer.byteLength > 0 ? 8 + finalBuffer.byteLength : 0);
          
          const glbBuffer = new ArrayBuffer(totalSize);
          const glbView = new DataView(glbBuffer);
          
          // Header
          glbView.setUint32(0, 0x46546C67, true); // 'glTF'
          glbView.setUint32(4, 2, true); // version
          glbView.setUint32(8, totalSize, true);
          
          // JSON chunk
          glbView.setUint32(12, jsonPadded.byteLength, true);
          glbView.setUint32(16, 0x4E4F534A, true); // 'JSON'
          
          const jsonView = new Uint8Array(glbBuffer, 20, jsonPadded.byteLength);
          jsonView.set(new Uint8Array(jsonPadded));
          
          // Binary chunk
          if (finalBuffer.byteLength > 0) {
            const binOffset = 20 + jsonPadded.byteLength;
            glbView.setUint32(binOffset, finalBuffer.byteLength, true);
            glbView.setUint32(binOffset + 4, 0x004E4942, true); // 'BIN\0'
            
            const binView = new Uint8Array(glbBuffer, binOffset + 8, finalBuffer.byteLength);
            binView.set(new Uint8Array(finalBuffer));
          }
          
          onCompleted(glbBuffer);
        } else {
          // GLTF format (JSON)
          if (finalBuffer.byteLength > 0) {
            // Convert buffer to base64 data URI
            const base64 = this.arrayBufferToBase64(finalBuffer);
            outputJSON.buffers[0].uri = 'data:application/octet-stream;base64,' + base64;
          }
          
          onCompleted(outputJSON);
        }

      } catch (error) {
        if (onError) {
          onError(error);
        } else {
          console.error('[3D Model Exporter] GLTFExporter error:', error);
        }
      }
    }

    processMesh(mesh, accessors, bufferViews, buffers, materials) {
      const geometry = mesh.geometry;
      const material = mesh.material;
      
      const meshDef = {
        primitives: []
      };

      const primitive = {
        attributes: {},
        mode: 4 // TRIANGLES
      };

      // Position
      if (geometry.attributes.position) {
        const position = geometry.attributes.position;
        primitive.attributes.POSITION = this.processAccessor(position, 'VEC3', buffers, bufferViews, accessors);
      }

      // Normal
      if (geometry.attributes.normal) {
        const normal = geometry.attributes.normal;
        primitive.attributes.NORMAL = this.processAccessor(normal, 'VEC3', buffers, bufferViews, accessors);
      }

      // UV
      if (geometry.attributes.uv) {
        const uv = geometry.attributes.uv;
        primitive.attributes.TEXCOORD_0 = this.processAccessor(uv, 'VEC2', buffers, bufferViews, accessors);
      }

      // Index
      if (geometry.index) {
        primitive.indices = this.processAccessor(geometry.index, 'SCALAR', buffers, bufferViews, accessors);
      }

      // Material
      if (material) {
        primitive.material = this.processMaterial(material, materials);
      }

      meshDef.primitives.push(primitive);

      return meshDef;
    }

    processAccessor(attribute, type, buffers, bufferViews, accessors) {
      const array = attribute.array;
      const buffer = array.buffer.slice(array.byteOffset, array.byteOffset + array.byteLength);
      
      const bufferIndex = buffers.length;
      buffers.push(buffer);

      const bufferView = {
        buffer: 0,
        byteOffset: buffers.slice(0, bufferIndex).reduce((sum, buf) => sum + buf.byteLength, 0),
        byteLength: buffer.byteLength
      };
      
      const bufferViewIndex = bufferViews.length;
      bufferViews.push(bufferView);

      const accessor = {
        bufferView: bufferViewIndex,
        byteOffset: 0,
        componentType: this.getComponentType(array),
        count: attribute.count,
        type: type
      };

      const accessorIndex = accessors.length;
      accessors.push(accessor);

      return accessorIndex;
    }

    processMaterial(material, materials) {
      const materialIndex = materials.length;
      
      const materialDef = {
        pbrMetallicRoughness: {}
      };

      if (material.color) {
        materialDef.pbrMetallicRoughness.baseColorFactor = [
          material.color.r,
          material.color.g,
          material.color.b,
          material.opacity !== undefined ? material.opacity : 1
        ];
      }

      if (material.metalness !== undefined) {
        materialDef.pbrMetallicRoughness.metallicFactor = material.metalness;
      }

      if (material.roughness !== undefined) {
        materialDef.pbrMetallicRoughness.roughnessFactor = material.roughness;
      }

      if (material.name) {
        materialDef.name = material.name;
      }

      materials.push(materialDef);

      return materialIndex;
    }

    getComponentType(array) {
      if (array instanceof Float32Array) return 5126;
      if (array instanceof Uint32Array) return 5125;
      if (array instanceof Uint16Array) return 5123;
      if (array instanceof Uint8Array) return 5121;
      return 5126;
    }

    stringToArrayBuffer(str) {
      const encoder = new TextEncoder();
      return encoder.encode(str).buffer;
    }

    getPaddedArrayBuffer(buffer, paddingByte = 0x20) {
      const paddedLength = Math.ceil(buffer.byteLength / 4) * 4;
      
      if (paddedLength !== buffer.byteLength) {
        const padded = new ArrayBuffer(paddedLength);
        const paddedView = new Uint8Array(padded);
        const bufferView = new Uint8Array(buffer);
        
        paddedView.set(bufferView);
        
        for (let i = buffer.byteLength; i < paddedLength; i++) {
          paddedView[i] = paddingByte;
        }
        
        return padded;
      }
      
      return buffer;
    }

    arrayBufferToBase64(buffer) {
      let binary = '';
      const bytes = new Uint8Array(buffer);
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    }
  }

  // Export to global scope
  window.GLTFExporter = GLTFExporter;
  THREE.GLTFExporter = GLTFExporter;
  
  console.log('[3D Model Exporter] GLTFExporter loaded');
})();
