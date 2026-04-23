const GameScene = {
    scene: null,
    camera: null,
    renderer: null,
    playerMech: null,
    enemyMech: null,
    particles: [],
    animationId: null,
    
    init: function(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a2e);
        this.scene.fog = new THREE.Fog(0x0a0a2e, 20, 80);
        
        const aspect = container.clientWidth / container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);
        this.camera.position.set(0, 8, 20);
        this.camera.lookAt(0, 3, 0);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(this.renderer.domElement);
        
        this.addLights();
        this.addGround();
        this.addBackground();
        
        window.addEventListener('resize', () => this.onResize());
        
        this.animate();
    },
    
    addLights: function() {
        const ambientLight = new THREE.AmbientLight(0x404080, 0.5);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.camera.left = -20;
        directionalLight.shadow.camera.right = 20;
        directionalLight.shadow.camera.top = 20;
        directionalLight.shadow.camera.bottom = -20;
        this.scene.add(directionalLight);
        
        const blueLight = new THREE.PointLight(0x4a9eff, 1, 30);
        blueLight.position.set(-10, 5, 0);
        this.scene.add(blueLight);
        
        const pinkLight = new THREE.PointLight(0xff6b9d, 1, 30);
        pinkLight.position.set(10, 5, 0);
        this.scene.add(pinkLight);
    },
    
    addGround: function() {
        const groundGeometry = new THREE.PlaneGeometry(60, 60);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a3e,
            roughness: 0.8,
            metalness: 0.2
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        const gridHelper = new THREE.GridHelper(60, 60, 0x3a3a6e, 0x2a2a4e);
        gridHelper.position.y = 0.01;
        this.scene.add(gridHelper);
        
        this.addBattlePlatforms();
    },
    
    addBattlePlatforms: function() {
        const platformGeometry = new THREE.BoxGeometry(12, 0.5, 12);
        const platformMaterial = new THREE.MeshStandardMaterial({
            color: 0x2a2a5e,
            roughness: 0.6,
            metalness: 0.4,
            emissive: 0x1a1a3e,
            emissiveIntensity: 0.2
        });
        
        const playerPlatform = new THREE.Mesh(platformGeometry, platformMaterial);
        playerPlatform.position.set(-8, 0, 0);
        playerPlatform.receiveShadow = true;
        this.scene.add(playerPlatform);
        
        const enemyPlatform = new THREE.Mesh(platformGeometry, platformMaterial);
        enemyPlatform.position.set(8, 0, 0);
        enemyPlatform.receiveShadow = true;
        this.scene.add(enemyPlatform);
        
        const borderGeometry = new THREE.BoxGeometry(12.2, 0.1, 12.2);
        const borderMaterial = new THREE.MeshBasicMaterial({
            color: 0x4a9eff,
            transparent: true,
            opacity: 0.6
        });
        
        const playerBorder = new THREE.Mesh(borderGeometry, borderMaterial);
        playerBorder.position.set(-8, 0.3, 0);
        this.scene.add(playerBorder);
        
        const enemyBorderMaterial = new THREE.MeshBasicMaterial({
            color: 0xff6b9d,
            transparent: true,
            opacity: 0.6
        });
        const enemyBorder = new THREE.Mesh(borderGeometry, enemyBorderMaterial);
        enemyBorder.position.set(8, 0.3, 0);
        this.scene.add(enemyBorder);
    },
    
    addBackground: function() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 1000;
        const positions = new Float32Array(starCount * 3);
        
        for (let i = 0; i < starCount * 3; i += 3) {
            positions[i] = (Math.random() - 0.5) * 200;
            positions[i + 1] = Math.random() * 100;
            positions[i + 2] = (Math.random() - 0.5) * 200;
        }
        
        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.3,
            transparent: true,
            opacity: 0.8
        });
        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);
        
        const buildingGeometry = new THREE.BoxGeometry(2, 15, 2);
        const buildingMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a3e,
            emissive: 0x0a0a1e,
            emissiveIntensity: 0.5
        });
        
        for (let i = 0; i < 10; i++) {
            const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
            building.position.set(
                (Math.random() - 0.5) * 80,
                7.5,
                -30 - Math.random() * 20
            );
            building.scale.set(
                0.5 + Math.random() * 1.5,
                0.5 + Math.random(),
                0.5 + Math.random() * 1.5
            );
            this.scene.add(building);
        }
    },
    
    createMech: function(type, isPlayer) {
        const mechGroup = new THREE.Group();
        mechGroup.castShadow = true;
        mechGroup.receiveShadow = true;
        
        const colorScheme = isPlayer ? {
            primary: 0x4a9eff,
            secondary: 0x2a6abf,
            accent: 0x6abfff
        } : {
            primary: 0xff6b9d,
            secondary: 0xbf4a7a,
            accent: 0xff9dbc
        };
        
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: colorScheme.primary,
            metalness: 0.7,
            roughness: 0.3
        });
        
        const detailMaterial = new THREE.MeshStandardMaterial({
            color: colorScheme.secondary,
            metalness: 0.8,
            roughness: 0.2
        });
        
        const accentMaterial = new THREE.MeshStandardMaterial({
            color: colorScheme.accent,
            metalness: 0.9,
            roughness: 0.1,
            emissive: colorScheme.accent,
            emissiveIntensity: 0.3
        });
        
        if (type === 'warrior') {
            this.createWarriorMech(mechGroup, bodyMaterial, detailMaterial, accentMaterial);
        } else {
            this.createAssassinMech(mechGroup, bodyMaterial, detailMaterial, accentMaterial);
        }
        
        const xPos = isPlayer ? -8 : 8;
        mechGroup.position.set(xPos, 0.5, 0);
        
        this.scene.add(mechGroup);
        
        return {
            group: mechGroup,
            type: type,
            isPlayer: isPlayer,
            parts: {},
            animations: {}
        };
    },
    
    createWarriorMech: function(group, bodyMat, detailMat, accentMat) {
        const bodyGeometry = new THREE.BoxGeometry(1.8, 2.2, 1.2);
        const body = new THREE.Mesh(bodyGeometry, bodyMat);
        body.position.y = 2.5;
        body.castShadow = true;
        group.add(body);
        
        const chestDetail = new THREE.Mesh(
            new THREE.BoxGeometry(1.6, 0.8, 0.3),
            accentMat
        );
        chestDetail.position.set(0, 2.8, 0.7);
        group.add(chestDetail);
        
        const headGeometry = new THREE.BoxGeometry(1, 0.8, 0.8);
        const head = new THREE.Mesh(headGeometry, detailMat);
        head.position.y = 4.2;
        head.castShadow = true;
        group.add(head);
        
        const visor = new THREE.Mesh(
            new THREE.BoxGeometry(0.8, 0.2, 0.1),
            accentMat
        );
        visor.position.set(0, 4.2, 0.45);
        group.add(visor);
        
        const upperArmGeometry = new THREE.BoxGeometry(0.5, 1.2, 0.5);
        const lowerArmGeometry = new THREE.BoxGeometry(0.4, 1.2, 0.4);
        
        const leftUpperArm = new THREE.Mesh(upperArmGeometry, detailMat);
        leftUpperArm.position.set(-1.3, 3, 0);
        leftUpperArm.castShadow = true;
        group.add(leftUpperArm);
        
        const leftLowerArm = new THREE.Mesh(lowerArmGeometry, bodyMat);
        leftLowerArm.position.set(-1.3, 1.8, 0);
        leftLowerArm.castShadow = true;
        group.add(leftLowerArm);
        
        const rightUpperArm = new THREE.Mesh(upperArmGeometry, detailMat);
        rightUpperArm.position.set(1.3, 3, 0);
        rightUpperArm.castShadow = true;
        group.add(rightUpperArm);
        
        const rightLowerArm = new THREE.Mesh(lowerArmGeometry, bodyMat);
        rightLowerArm.position.set(1.3, 1.8, 0);
        rightLowerArm.castShadow = true;
        group.add(rightLowerArm);
        
        const upperLegGeometry = new THREE.BoxGeometry(0.6, 1.4, 0.6);
        const lowerLegGeometry = new THREE.BoxGeometry(0.5, 1.4, 0.5);
        
        const leftUpperLeg = new THREE.Mesh(upperLegGeometry, detailMat);
        leftUpperLeg.position.set(-0.5, 0.2, 0);
        leftUpperLeg.castShadow = true;
        group.add(leftUpperLeg);
        
        const leftLowerLeg = new THREE.Mesh(lowerLegGeometry, bodyMat);
        leftLowerLeg.position.set(-0.5, -1.2, 0);
        leftLowerLeg.castShadow = true;
        group.add(leftLowerLeg);
        
        const rightUpperLeg = new THREE.Mesh(upperLegGeometry, detailMat);
        rightUpperLeg.position.set(0.5, 0.2, 0);
        rightUpperLeg.castShadow = true;
        group.add(rightUpperLeg);
        
        const rightLowerLeg = new THREE.Mesh(lowerLegGeometry, bodyMat);
        rightLowerLeg.position.set(0.5, -1.2, 0);
        rightLowerLeg.castShadow = true;
        group.add(rightLowerLeg);
        
        group.parts = {
            body, head,
            leftUpperArm, leftLowerArm,
            rightUpperArm, rightLowerArm,
            leftUpperLeg, leftLowerLeg,
            rightUpperLeg, rightLowerLeg
        };
    },
    
    createAssassinMech: function(group, bodyMat, detailMat, accentMat) {
        const bodyGeometry = new THREE.ConeGeometry(0.8, 2, 4);
        const body = new THREE.Mesh(bodyGeometry, bodyMat);
        body.position.y = 2.5;
        body.rotation.y = Math.PI / 4;
        body.castShadow = true;
        group.add(body);
        
        const headGeometry = new THREE.ConeGeometry(0.6, 1, 4);
        const head = new THREE.Mesh(headGeometry, detailMat);
        head.position.y = 4.2;
        head.rotation.y = Math.PI / 4;
        head.castShadow = true;
        group.add(head);
        
        const visor = new THREE.Mesh(
            new THREE.BoxGeometry(0.6, 0.15, 0.1),
            accentMat
        );
        visor.position.set(0, 4.2, 0.45);
        group.add(visor);
        
        const upperArmGeometry = new THREE.CylinderGeometry(0.15, 0.2, 1, 6);
        const lowerArmGeometry = new THREE.CylinderGeometry(0.12, 0.15, 1, 6);
        
        const leftUpperArm = new THREE.Mesh(upperArmGeometry, detailMat);
        leftUpperArm.position.set(-1.2, 3, 0);
        leftUpperArm.rotation.z = 0.3;
        leftUpperArm.castShadow = true;
        group.add(leftUpperArm);
        
        const leftLowerArm = new THREE.Mesh(lowerArmGeometry, bodyMat);
        leftLowerArm.position.set(-1.4, 1.8, 0);
        leftLowerArm.rotation.z = 0.3;
        leftLowerArm.castShadow = true;
        group.add(leftLowerArm);
        
        const rightUpperArm = new THREE.Mesh(upperArmGeometry, detailMat);
        rightUpperArm.position.set(1.2, 3, 0);
        rightUpperArm.rotation.z = -0.3;
        rightUpperArm.castShadow = true;
        group.add(rightUpperArm);
        
        const rightLowerArm = new THREE.Mesh(lowerArmGeometry, bodyMat);
        rightLowerArm.position.set(1.4, 1.8, 0);
        rightLowerArm.rotation.z = -0.3;
        rightLowerArm.castShadow = true;
        group.add(rightLowerArm);
        
        const upperLegGeometry = new THREE.CylinderGeometry(0.2, 0.25, 1.2, 6);
        const lowerLegGeometry = new THREE.CylinderGeometry(0.15, 0.2, 1.2, 6);
        
        const leftUpperLeg = new THREE.Mesh(upperLegGeometry, detailMat);
        leftUpperLeg.position.set(-0.4, 0.3, 0);
        leftUpperLeg.castShadow = true;
        group.add(leftUpperLeg);
        
        const leftLowerLeg = new THREE.Mesh(lowerLegGeometry, bodyMat);
        leftLowerLeg.position.set(-0.4, -1, 0);
        leftLowerLeg.castShadow = true;
        group.add(leftLowerLeg);
        
        const rightUpperLeg = new THREE.Mesh(upperLegGeometry, detailMat);
        rightUpperLeg.position.set(0.4, 0.3, 0);
        rightUpperLeg.castShadow = true;
        group.add(rightUpperLeg);
        
        const rightLowerLeg = new THREE.Mesh(lowerLegGeometry, bodyMat);
        rightLowerLeg.position.set(0.4, -1, 0);
        rightLowerLeg.castShadow = true;
        group.add(rightLowerLeg);
        
        const thrusterGeometry = new THREE.ConeGeometry(0.2, 0.4, 4);
        const thrusterMaterial = new THREE.MeshStandardMaterial({
            color: 0xff8800,
            emissive: 0xff6600,
            emissiveIntensity: 0.8
        });
        
        const leftThruster = new THREE.Mesh(thrusterGeometry, thrusterMaterial);
        leftThruster.position.set(-0.6, 0, -0.5);
        leftThruster.rotation.x = Math.PI / 2;
        group.add(leftThruster);
        
        const rightThruster = new THREE.Mesh(thrusterGeometry, thrusterMaterial);
        rightThruster.position.set(0.6, 0, -0.5);
        rightThruster.rotation.x = Math.PI / 2;
        group.add(rightThruster);
        
        group.parts = {
            body, head,
            leftUpperArm, leftLowerArm,
            rightUpperArm, rightLowerArm,
            leftUpperLeg, leftLowerLeg,
            rightUpperLeg, rightLowerLeg,
            leftThruster, rightThruster
        };
    },
    
    createWeapon: function(weaponType, isPlayer) {
        const weaponGroup = new THREE.Group();
        
        const xPos = isPlayer ? -8 : 8;
        weaponGroup.position.set(xPos + (isPlayer ? 1.5 : -1.5), 2.5, 0);
        
        switch(weaponType) {
            case 'missile':
                this.createMissileLauncher(weaponGroup, isPlayer);
                break;
            case 'plasma':
                this.createPlasmaCannon(weaponGroup, isPlayer);
                break;
            case 'laser':
                this.createLaserSword(weaponGroup, isPlayer);
                break;
        }
        
        this.scene.add(weaponGroup);
        return weaponGroup;
    },
    
    createMissileLauncher: function(group, isPlayer) {
        const color = isPlayer ? 0x4a9eff : 0xff6b9d;
        const material = new THREE.MeshStandardMaterial({
            color: color,
            metalness: 0.8,
            roughness: 0.2
        });
        
        const tubeGeometry = new THREE.CylinderGeometry(0.15, 0.15, 1.5, 8);
        const tube1 = new THREE.Mesh(tubeGeometry, material);
        tube1.rotation.z = Math.PI / 2;
        tube1.position.y = 0.2;
        group.add(tube1);
        
        const tube2 = new THREE.Mesh(tubeGeometry, material);
        tube2.rotation.z = Math.PI / 2;
        tube2.position.y = -0.2;
        group.add(tube2);
        
        const bodyGeometry = new THREE.BoxGeometry(0.8, 0.6, 0.4);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            metalness: 0.9,
            roughness: 0.1
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.x = -0.4;
        group.add(body);
    },
    
    createPlasmaCannon: function(group, isPlayer) {
        const color = isPlayer ? 0x00ffff : 0xff00ff;
        const material = new THREE.MeshStandardMaterial({
            color: 0x444444,
            metalness: 0.9,
            roughness: 0.1
        });
        
        const barrelGeometry = new THREE.CylinderGeometry(0.2, 0.25, 2, 8);
        const barrel = new THREE.Mesh(barrelGeometry, material);
        barrel.rotation.z = Math.PI / 2;
        group.add(barrel);
        
        const coreGeometry = new THREE.SphereGeometry(0.3, 16, 16);
        const coreMaterial = new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 1,
            transparent: true,
            opacity: 0.8
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        core.position.x = -0.5;
        group.add(core);
        
        const ringGeometry = new THREE.TorusGeometry(0.35, 0.05, 8, 16);
        const ringMaterial = new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.5
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.x = -0.5;
        ring.rotation.y = Math.PI / 2;
        group.add(ring);
    },
    
    createLaserSword: function(group, isPlayer) {
        const color = isPlayer ? 0x4a9eff : 0xff6b9d;
        const hiltMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            metalness: 0.9,
            roughness: 0.1
        });
        
        const hiltGeometry = new THREE.CylinderGeometry(0.1, 0.12, 0.5, 8);
        const hilt = new THREE.Mesh(hiltGeometry, hiltMaterial);
        hilt.rotation.z = Math.PI / 2;
        hilt.position.x = -0.25;
        group.add(hilt);
        
        const bladeGeometry = new THREE.ConeGeometry(0.08, 1.8, 8);
        const bladeMaterial = new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 1,
            transparent: true,
            opacity: 0.9
        });
        const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
        blade.rotation.z = -Math.PI / 2;
        blade.position.x = 0.9;
        group.add(blade);
        
        const glowGeometry = new THREE.ConeGeometry(0.15, 2, 8);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.rotation.z = -Math.PI / 2;
        glow.position.x = 0.9;
        group.add(glow);
    },
    
    createProjectile: function(from, to, type) {
        const projectileGroup = new THREE.Group();
        
        let geometry, material;
        
        switch(type) {
            case 'missile':
                geometry = new THREE.ConeGeometry(0.1, 0.4, 4);
                material = new THREE.MeshStandardMaterial({
                    color: 0xff4444,
                    emissive: 0xff2222,
                    emissiveIntensity: 0.5
                });
                break;
            case 'plasma':
                geometry = new THREE.SphereGeometry(0.15, 8, 8);
                material = new THREE.MeshStandardMaterial({
                    color: 0x00ffff,
                    emissive: 0x00ffff,
                    emissiveIntensity: 1,
                    transparent: true,
                    opacity: 0.8
                });
                break;
            case 'laser':
                geometry = new THREE.CylinderGeometry(0.05, 0.05, 2, 6);
                material = new THREE.MeshStandardMaterial({
                    color: 0xff0000,
                    emissive: 0xff0000,
                    emissiveIntensity: 1,
                    transparent: true,
                    opacity: 0.9
                });
                break;
            default:
                geometry = new THREE.SphereGeometry(0.1, 8, 8);
                material = new THREE.MeshStandardMaterial({
                    color: 0xffff00,
                    emissive: 0xffff00,
                    emissiveIntensity: 0.5
                });
        }
        
        const projectile = new THREE.Mesh(geometry, material);
        projectileGroup.add(projectile);
        
        projectileGroup.position.copy(from);
        
        const direction = to.clone().sub(from).normalize();
        const angle = Math.atan2(direction.x, direction.z);
        projectileGroup.rotation.y = angle;
        
        if (type === 'laser') {
            projectile.rotation.x = Math.PI / 2;
        } else if (type === 'missile') {
            projectile.rotation.x = -Math.PI / 2;
        }
        
        this.scene.add(projectileGroup);
        
        return {
            mesh: projectileGroup,
            velocity: direction.multiplyScalar(0.5),
            target: to,
            type: type,
            life: 100
        };
    },
    
    updateProjectiles: function() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            if (p.isProjectile) {
                p.mesh.position.add(p.velocity);
                p.life--;
                
                if (p.life <= 0) {
                    this.scene.remove(p.mesh);
                    this.particles.splice(i, 1);
                }
            }
        }
    },
    
    animate: function() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        this.updateProjectiles();
        
        this.animateMechs();
        
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    },
    
    animateMechs: function() {
        const time = Date.now() * 0.001;
        
        if (this.playerMech && this.playerMech.group) {
            this.playerMech.group.position.y = 0.5 + Math.sin(time * 2) * 0.1;
            
            if (this.playerMech.group.parts) {
                const parts = this.playerMech.group.parts;
                if (parts.leftUpperArm) {
                    parts.leftUpperArm.rotation.z = Math.sin(time * 1.5) * 0.1;
                }
                if (parts.rightUpperArm) {
                    parts.rightUpperArm.rotation.z = -Math.sin(time * 1.5) * 0.1;
                }
                if (parts.leftThruster && parts.rightThruster) {
                    const thrusterScale = 1 + Math.sin(time * 10) * 0.3;
                    parts.leftThruster.scale.z = thrusterScale;
                    parts.rightThruster.scale.z = thrusterScale;
                }
            }
        }
        
        if (this.enemyMech && this.enemyMech.group) {
            this.enemyMech.group.position.y = 0.5 + Math.sin(time * 2 + 1) * 0.1;
            
            if (this.enemyMech.group.parts) {
                const parts = this.enemyMech.group.parts;
                if (parts.leftUpperArm) {
                    parts.leftUpperArm.rotation.z = Math.sin(time * 1.5 + 0.5) * 0.1;
                }
                if (parts.rightUpperArm) {
                    parts.rightUpperArm.rotation.z = -Math.sin(time * 1.5 + 0.5) * 0.1;
                }
                if (parts.leftThruster && parts.rightThruster) {
                    const thrusterScale = 1 + Math.sin(time * 10 + 0.5) * 0.3;
                    parts.leftThruster.scale.z = thrusterScale;
                    parts.rightThruster.scale.z = thrusterScale;
                }
            }
        }
    },
    
    createExplosion: function(position, color = 0xff4400) {
        const particleCount = 30;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        const colorObj = new THREE.Color(color);
        
        for (let i = 0; i < particleCount * 3; i += 3) {
            positions[i] = position.x;
            positions[i + 1] = position.y;
            positions[i + 2] = position.z;
            
            colors[i] = colorObj.r;
            colors[i + 1] = colorObj.g;
            colors[i + 2] = colorObj.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 0.3,
            vertexColors: true,
            transparent: true,
            opacity: 1
        });
        
        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);
        
        const velocities = [];
        for (let i = 0; i < particleCount; i++) {
            velocities.push(new THREE.Vector3(
                (Math.random() - 0.5) * 0.3,
                Math.random() * 0.3,
                (Math.random() - 0.5) * 0.3
            ));
        }
        
        this.particles.push({
            mesh: particles,
            velocities: velocities,
            life: 60,
            isExplosion: true
        });
    },
    
    createShield: function(mech, isPlayer) {
        const color = isPlayer ? 0x4a9eff : 0xff6b9d;
        
        const geometry = new THREE.SphereGeometry(3, 32, 32);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide,
            wireframe: false
        });
        
        const shield = new THREE.Mesh(geometry, material);
        shield.position.copy(mech.group.position);
        
        const wireframeGeometry = new THREE.SphereGeometry(3.01, 32, 32);
        const wireframeMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.5,
            wireframe: true
        });
        const wireframe = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
        shield.add(wireframe);
        
        this.scene.add(shield);
        
        return {
            mesh: shield,
            mech: mech,
            life: 120
        };
    },
    
    updateEffects: function() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            if (p.isExplosion) {
                const positions = p.mesh.geometry.attributes.position.array;
                const colors = p.mesh.geometry.attributes.color.array;
                
                for (let j = 0; j < p.velocities.length; j++) {
                    const idx = j * 3;
                    positions[idx] += p.velocities[j].x;
                    positions[idx + 1] += p.velocities[j].y;
                    positions[idx + 2] += p.velocities[j].z;
                    p.velocities[j].y -= 0.01;
                }
                
                p.mesh.geometry.attributes.position.needsUpdate = true;
                p.mesh.material.opacity = p.life / 60;
                p.life--;
                
                if (p.life <= 0) {
                    this.scene.remove(p.mesh);
                    this.particles.splice(i, 1);
                }
            }
            
            if (p.isShield) {
                p.life--;
                p.mesh.position.copy(p.mech.group.position);
                p.mesh.rotation.y += 0.02;
                p.mesh.material.opacity = 0.2 * (p.life / 120);
                
                if (p.life <= 0) {
                    this.scene.remove(p.mesh);
                    this.particles.splice(i, 1);
                }
            }
        }
    },
    
    clear: function() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        while (this.particles.length > 0) {
            const p = this.particles.pop();
            if (p.mesh) {
                this.scene.remove(p.mesh);
            }
        }
        
        if (this.playerMech && this.playerMech.group) {
            this.scene.remove(this.playerMech.group);
        }
        if (this.enemyMech && this.enemyMech.group) {
            this.scene.remove(this.enemyMech.group);
        }
        
        this.playerMech = null;
        this.enemyMech = null;
    },
    
    onResize: function() {
        const container = this.renderer?.domElement?.parentElement;
        if (!container || !this.camera || !this.renderer) return;
        
        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }
};
