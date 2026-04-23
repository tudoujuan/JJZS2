const Game = {
    state: 'menu',
    selectedMechType: null,
    playerMech: null,
    enemyMech: null,
    previewScene: null,
    previewCamera: null,
    previewRenderer: null,
    previewAnimationId: null,
    
    init: function() {
        GameUI.init();
        
        this.setupEventListeners();
        
        setTimeout(() => {
            this.initPreviewScenes();
        }, 100);
    },
    
    setupEventListeners: function() {
        document.addEventListener('DOMContentLoaded', () => {
            this.init();
        });
    },
    
    initPreviewScenes: function() {
        this.initMechPreview('warrior-preview', 'warrior');
        this.initMechPreview('assassin-preview', 'assassin');
        
        const assemblePreview = document.getElementById('assemble-preview');
        if (assemblePreview) {
            this.initAssemblePreview(assemblePreview);
        }
    },
    
    initMechPreview: function(containerId, mechType) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0a0a2e);
        
        const width = container.clientWidth || 200;
        const height = container.clientHeight || 200;
        
        const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
        camera.position.set(0, 3, 5);
        camera.lookAt(0, 2, 0);
        
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        container.appendChild(renderer.domElement);
        
        const ambientLight = new THREE.AmbientLight(0x404080, 0.6);
        scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 5);
        scene.add(directionalLight);
        
        const mechGroup = this.createPreviewMech(mechType);
        scene.add(mechGroup);
        
        const animate = () => {
            requestAnimationFrame(animate);
            
            mechGroup.rotation.y += 0.01;
            mechGroup.position.y = 0.2 + Math.sin(Date.now() * 0.003) * 0.1;
            
            renderer.render(scene, camera);
        };
        
        animate();
    },
    
    createPreviewMech: function(type) {
        const group = new THREE.Group();
        
        const color = 0x4a9eff;
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: color,
            metalness: 0.7,
            roughness: 0.3
        });
        
        const detailMaterial = new THREE.MeshStandardMaterial({
            color: 0x2a6abf,
            metalness: 0.8,
            roughness: 0.2
        });
        
        if (type === 'warrior') {
            const bodyGeometry = new THREE.BoxGeometry(1.2, 1.5, 0.8);
            const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
            body.position.y = 1.5;
            group.add(body);
            
            const headGeometry = new THREE.BoxGeometry(0.7, 0.6, 0.5);
            const head = new THREE.Mesh(headGeometry, detailMaterial);
            head.position.y = 2.6;
            group.add(head);
            
            const armGeometry = new THREE.BoxGeometry(0.3, 0.8, 0.3);
            const leftArm = new THREE.Mesh(armGeometry, detailMaterial);
            leftArm.position.set(-0.8, 1.8, 0);
            group.add(leftArm);
            
            const rightArm = new THREE.Mesh(armGeometry, detailMaterial);
            rightArm.position.set(0.8, 1.8, 0);
            group.add(rightArm);
            
            const legGeometry = new THREE.BoxGeometry(0.4, 0.8, 0.4);
            const leftLeg = new THREE.Mesh(legGeometry, bodyMaterial);
            leftLeg.position.set(-0.3, 0.4, 0);
            group.add(leftLeg);
            
            const rightLeg = new THREE.Mesh(legGeometry, bodyMaterial);
            rightLeg.position.set(0.3, 0.4, 0);
            group.add(rightLeg);
        } else {
            const bodyGeometry = new THREE.ConeGeometry(0.5, 1.5, 4);
            const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
            body.position.y = 1.5;
            body.rotation.y = Math.PI / 4;
            group.add(body);
            
            const headGeometry = new THREE.ConeGeometry(0.4, 0.8, 4);
            const head = new THREE.Mesh(headGeometry, detailMaterial);
            head.position.y = 2.7;
            head.rotation.y = Math.PI / 4;
            group.add(head);
            
            const armGeometry = new THREE.CylinderGeometry(0.1, 0.15, 0.7, 6);
            const leftArm = new THREE.Mesh(armGeometry, detailMaterial);
            leftArm.position.set(-0.7, 1.8, 0);
            leftArm.rotation.z = 0.3;
            group.add(leftArm);
            
            const rightArm = new THREE.Mesh(armGeometry, detailMaterial);
            rightArm.position.set(0.7, 1.8, 0);
            rightArm.rotation.z = -0.3;
            group.add(rightArm);
            
            const legGeometry = new THREE.CylinderGeometry(0.12, 0.15, 0.8, 6);
            const leftLeg = new THREE.Mesh(legGeometry, bodyMaterial);
            leftLeg.position.set(-0.25, 0.4, 0);
            group.add(leftLeg);
            
            const rightLeg = new THREE.Mesh(legGeometry, bodyMaterial);
            rightLeg.position.set(0.25, 0.4, 0);
            group.add(rightLeg);
        }
        
        return group;
    },
    
    initAssemblePreview: function(container) {
        this.previewScene = new THREE.Scene();
        this.previewScene.background = new THREE.Color(0x0a0a2e);
        
        const width = container.clientWidth || 400;
        const height = container.clientHeight || 300;
        
        this.previewCamera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
        this.previewCamera.position.set(0, 3, 6);
        this.previewCamera.lookAt(0, 2, 0);
        
        this.previewRenderer = new THREE.WebGLRenderer({ antialias: true });
        this.previewRenderer.setSize(width, height);
        container.appendChild(this.previewRenderer.domElement);
        
        const ambientLight = new THREE.AmbientLight(0x404080, 0.6);
        this.previewScene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 5);
        this.previewScene.add(directionalLight);
        
        this.animateAssemblePreview();
    },
    
    animateAssemblePreview: function() {
        this.previewAnimationId = requestAnimationFrame(() => this.animateAssemblePreview());
        
        this.previewScene.children.forEach(child => {
            if (child.type === 'Group') {
                child.rotation.y += 0.005;
                child.position.y = 0.2 + Math.sin(Date.now() * 0.002) * 0.1;
            }
        });
        
        if (this.previewRenderer && this.previewScene && this.previewCamera) {
            this.previewRenderer.render(this.previewScene, this.previewCamera);
        }
    },
    
    updateAssemblePreview: function(mechType) {
        if (!this.previewScene) return;
        
        this.previewScene.children = this.previewScene.children.filter(
            child => child.type !== 'Group'
        );
        
        if (mechType) {
            const mech = this.createPreviewMech(mechType);
            this.previewScene.add(mech);
        }
    },
    
    selectMech: function(type) {
        this.selectedMechType = type;
        
        const stats = MechSystem.selectBlueprint(type);
        
        if (stats) {
            GameUI.updateStatBars({
                maxHp: stats.maxHp,
                attack: stats.attack,
                defense: stats.defense,
                maxEnergy: stats.maxEnergy
            });
        }
        
        this.updateAssemblePreview(type);
        
        GameUI.showScreen('mech-assemble');
    },
    
    equipPart: function(category, partName) {
        const stats = MechSystem.equipPart(category, partName);
        
        if (stats) {
            GameUI.updateStatBars({
                maxHp: stats.maxHp,
                attack: stats.attack,
                defense: stats.defense,
                maxEnergy: stats.maxEnergy
            });
            
            GameUI.updatePartStatus(category, MechSystem.parts[category][partName].name);
        }
    },
    
    startBattle: function() {
        if (!this.selectedMechType) {
            alert('请先选择机甲！');
            return;
        }
        
        GameUI.showScreen('battle-screen');
        
        setTimeout(() => {
            GameScene.clear();
            
            GameScene.init('canvas-container');
            
            this.playerMech = MechSystem.createMechInstance(this.selectedMechType, true);
            
            const enemyTypes = ['warrior', 'assassin'];
            const enemyType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
            
            const originalBlueprint = MechSystem.currentBlueprint;
            MechSystem.selectBlueprint(enemyType);
            this.enemyMech = MechSystem.createMechInstance(enemyType, false);
            MechSystem.currentBlueprint = originalBlueprint;
            
            BattleSystem.init(this.playerMech, this.enemyMech);
            
            this.state = 'battle';
            
        }, 100);
    },
    
    useSkill: function(skillType) {
        if (this.state !== 'battle') return;
        
        const result = BattleSystem.playerAttack(skillType);
        return result;
    },
    
    rematch: function() {
        GameUI.showScreen('mech-select');
        this.state = 'menu';
        BattleSystem.reset();
        GameScene.clear();
    },
    
    getState: function() {
        return this.state;
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Game.init());
} else {
    Game.init();
}
