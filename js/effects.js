const EffectSystem = {
    activeEffects: [],
    
    createHitEffect: function(position, color = 0xffff00) {
        if (!GameScene || !GameScene.scene) return;
        
        const geometry = new THREE.SphereGeometry(0.5, 16, 16);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8
        });
        
        const hit = new THREE.Mesh(geometry, material);
        hit.position.copy(position);
        
        GameScene.scene.add(hit);
        
        this.activeEffects.push({
            mesh: hit,
            life: 30,
            maxLife: 30,
            type: 'hit'
        });
    },
    
    createExplosionEffect: function(position, color = 0xff4400) {
        if (!GameScene || !GameScene.scene) return;
        
        const particleCount = 50;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        const colorObj = new THREE.Color(color);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            positions[i3] = position.x;
            positions[i3 + 1] = position.y;
            positions[i3 + 2] = position.z;
            
            colors[i3] = colorObj.r + (Math.random() - 0.5) * 0.3;
            colors[i3 + 1] = colorObj.g + (Math.random() - 0.5) * 0.3;
            colors[i3 + 2] = colorObj.b + (Math.random() - 0.5) * 0.3;
            
            sizes[i] = 0.1 + Math.random() * 0.3;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.PointsMaterial({
            size: 0.2,
            vertexColors: true,
            transparent: true,
            opacity: 1,
            sizeAttenuation: true
        });
        
        const particles = new THREE.Points(geometry, material);
        GameScene.scene.add(particles);
        
        const velocities = [];
        for (let i = 0; i < particleCount; i++) {
            velocities.push(new THREE.Vector3(
                (Math.random() - 0.5) * 0.4,
                Math.random() * 0.4,
                (Math.random() - 0.5) * 0.4
            ));
        }
        
        this.activeEffects.push({
            mesh: particles,
            velocities: velocities,
            life: 60,
            maxLife: 60,
            type: 'explosion'
        });
    },
    
    createLaserEffect: function(from, to, color = 0xff0000) {
        if (!GameScene || !GameScene.scene) return;
        
        const geometry = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.9
        });
        
        const laser = new THREE.Mesh(geometry, material);
        
        const direction = to.clone().sub(from);
        const length = direction.length();
        laser.scale.y = length;
        
        const midPoint = from.clone().add(to).multiplyScalar(0.5);
        laser.position.copy(midPoint);
        
        laser.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            direction.normalize()
        );
        
        GameScene.scene.add(laser);
        
        this.activeEffects.push({
            mesh: laser,
            life: 10,
            maxLife: 10,
            type: 'laser'
        });
    },
    
    createShieldEffect: function(mech, isPlayer) {
        if (!GameScene || !GameScene.scene) return;
        
        const color = isPlayer ? 0x4a9eff : 0xff6b9d;
        
        const geometry = new THREE.SphereGeometry(3, 32, 32);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide,
            wireframe: false
        });
        
        const shield = new THREE.Mesh(geometry, material);
        shield.position.copy(mech.group.position);
        
        const wireframeGeometry = new THREE.SphereGeometry(3.01, 32, 32);
        const wireframeMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.6,
            wireframe: true
        });
        const wireframe = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
        shield.add(wireframe);
        
        GameScene.scene.add(shield);
        
        const effect = {
            mesh: shield,
            mech: mech,
            life: 120,
            maxLife: 120,
            type: 'shield',
            isPlayer: isPlayer
        };
        
        this.activeEffects.push(effect);
        
        return effect;
    },
    
    createPowerUpEffect: function(mech, isPlayer) {
        if (!GameScene || !GameScene.scene) return;
        
        const color = isPlayer ? 0x00ffff : 0xff00ff;
        
        const particleCount = 30;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        const colorObj = new THREE.Color(color);
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const radius = 2 + Math.random() * 0.5;
            const i3 = i * 3;
            
            positions[i3] = mech.group.position.x + Math.cos(angle) * radius;
            positions[i3 + 1] = mech.group.position.y + Math.random() * 4;
            positions[i3 + 2] = mech.group.position.z + Math.sin(angle) * radius;
            
            colors[i3] = colorObj.r;
            colors[i3 + 1] = colorObj.g;
            colors[i3 + 2] = colorObj.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.2,
            vertexColors: true,
            transparent: true,
            opacity: 1
        });
        
        const particles = new THREE.Points(geometry, material);
        GameScene.scene.add(particles);
        
        const effect = {
            mesh: particles,
            mech: mech,
            life: 180,
            maxLife: 180,
            type: 'powerup'
        };
        
        this.activeEffects.push(effect);
        
        return effect;
    },
    
    createUltimateEffect: function(position, isPlayer) {
        if (!GameScene || !GameScene.scene) return;
        
        const color = isPlayer ? 0x00ffff : 0xff00ff;
        
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const geometry = new THREE.RingGeometry(0.5 + i * 2, 1 + i * 2, 32);
                const material = new THREE.MeshBasicMaterial({
                    color: color,
                    transparent: true,
                    opacity: 0.8,
                    side: THREE.DoubleSide
                });
                
                const ring = new THREE.Mesh(geometry, material);
                ring.position.copy(position);
                ring.rotation.x = Math.PI / 2;
                
                GameScene.scene.add(ring);
                
                this.activeEffects.push({
                    mesh: ring,
                    life: 30,
                    maxLife: 30,
                    type: 'ring',
                    growSpeed: 0.2
                });
            }, i * 100);
        }
        
        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                this.createExplosionEffect(
                    new THREE.Vector3(
                        position.x + (Math.random() - 0.5) * 6,
                        position.y + Math.random() * 4,
                        position.z + (Math.random() - 0.5) * 6
                    ),
                    color
                );
            }, i * 50);
        }
    },
    
    update: function() {
        for (let i = this.activeEffects.length - 1; i >= 0; i--) {
            const effect = this.activeEffects[i];
            effect.life--;
            
            const progress = 1 - (effect.life / effect.maxLife);
            
            switch(effect.type) {
                case 'hit':
                    effect.mesh.scale.setScalar(1 + progress * 2);
                    effect.mesh.material.opacity = 1 - progress;
                    break;
                    
                case 'explosion':
                    const positions = effect.mesh.geometry.attributes.position.array;
                    for (let j = 0; j < effect.velocities.length; j++) {
                        const idx = j * 3;
                        positions[idx] += effect.velocities[j].x;
                        positions[idx + 1] += effect.velocities[j].y;
                        positions[idx + 2] += effect.velocities[j].z;
                        effect.velocities[j].y -= 0.01;
                    }
                    effect.mesh.geometry.attributes.position.needsUpdate = true;
                    effect.mesh.material.opacity = 1 - progress;
                    break;
                    
                case 'laser':
                    effect.mesh.material.opacity = 1 - progress;
                    break;
                    
                case 'shield':
                    if (effect.mech && effect.mech.group) {
                        effect.mesh.position.copy(effect.mech.group.position);
                    }
                    effect.mesh.rotation.y += 0.03;
                    effect.mesh.children.forEach(child => {
                        if (child.rotation) child.rotation.y += 0.05;
                    });
                    effect.mesh.material.opacity = 0.3 * (1 - progress * 0.5);
                    break;
                    
                case 'powerup':
                    const pPositions = effect.mesh.geometry.attributes.position.array;
                    const time = Date.now() * 0.003;
                    
                    for (let j = 0; j < pPositions.length; j += 3) {
                        const index = j / 3;
                        const angle = time + index * 0.2;
                        const radius = 2 + Math.sin(time + index) * 0.5;
                        
                        if (effect.mech && effect.mech.group) {
                            pPositions[j] = effect.mech.group.position.x + Math.cos(angle) * radius;
                            pPositions[j + 1] = effect.mech.group.position.y + Math.sin(time * 2 + index) * 2 + 2;
                            pPositions[j + 2] = effect.mech.group.position.z + Math.sin(angle) * radius;
                        }
                    }
                    effect.mesh.geometry.attributes.position.needsUpdate = true;
                    effect.mesh.material.opacity = 1 - progress * 0.5;
                    break;
                    
                case 'ring':
                    if (effect.growSpeed) {
                        const currentScale = effect.mesh.scale.x + effect.growSpeed;
                        effect.mesh.scale.setScalar(currentScale);
                    }
                    effect.mesh.material.opacity = 1 - progress;
                    break;
            }
            
            if (effect.life <= 0) {
                if (GameScene && GameScene.scene) {
                    GameScene.scene.remove(effect.mesh);
                }
                if (effect.mesh.geometry) {
                    effect.mesh.geometry.dispose();
                }
                if (effect.mesh.material) {
                    if (Array.isArray(effect.mesh.material)) {
                        effect.mesh.material.forEach(m => m.dispose());
                    } else {
                        effect.mesh.material.dispose();
                    }
                }
                this.activeEffects.splice(i, 1);
            }
        }
    },
    
    clearAll: function() {
        for (let i = this.activeEffects.length - 1; i >= 0; i--) {
            const effect = this.activeEffects[i];
            if (GameScene && GameScene.scene) {
                GameScene.scene.remove(effect.mesh);
            }
        }
        this.activeEffects = [];
    }
};
