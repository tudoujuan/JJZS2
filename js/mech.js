const MechSystem = {
    blueprints: {
        warrior: {
            name: '战士型',
            baseStats: {
                maxHp: 100,
                attack: 20,
                defense: 15,
                maxEnergy: 100,
                speed: 10
            },
            description: '攻防均衡，适合新手'
        },
        assassin: {
            name: '刺客型',
            baseStats: {
                maxHp: 80,
                attack: 30,
                defense: 10,
                maxEnergy: 80,
                speed: 15
            },
            description: '高攻高速，低防御'
        }
    },
    
    parts: {
        weapon: {
            missile: {
                name: '弹道导弹',
                stats: { attack: 15 },
                description: '攻击力 +15'
            },
            plasma: {
                name: '等离子炮',
                stats: { attack: 25 },
                description: '攻击力 +25，消耗能量'
            },
            laser: {
                name: '激光剑',
                stats: { attack: 20 },
                description: '攻击力 +20，攻速快'
            }
        },
        armor: {
            standard: {
                name: '标准装甲',
                stats: { defense: 10 },
                description: '防御力 +10'
            },
            heavy: {
                name: '重型装甲',
                stats: { defense: 25, speed: -10 },
                description: '防御力 +25，速度 -10%'
            },
            energy: {
                name: '能量护盾',
                stats: { defense: 15, maxEnergy: 20 },
                description: '防御力 +15，能量 +20'
            }
        },
        booster: {
            standard: {
                name: '标准推进器',
                stats: { },
                description: '机动性一般'
            },
            high: {
                name: '高速推进器',
                stats: { speed: 20, defense: -5 },
                description: '速度 +20%，防御力 -5'
            },
            stealth: {
                name: '隐身推进器',
                stats: { evasion: 15 },
                description: '闪避率 +15%'
            }
        }
    },
    
    currentBlueprint: null,
    equippedParts: {
        weapon: 'missile',
        armor: 'standard',
        booster: 'standard'
    },
    
    selectBlueprint: function(type) {
        const blueprint = this.blueprints[type];
        if (blueprint) {
            this.currentBlueprint = type;
            this.equippedParts = {
                weapon: 'missile',
                armor: 'standard',
                booster: 'standard'
            };
            return this.calculateStats();
        }
        return null;
    },
    
    equipPart: function(category, partName) {
        const part = this.parts[category]?.[partName];
        if (part) {
            this.equippedParts[category] = partName;
            return this.calculateStats();
        }
        return null;
    },
    
    calculateStats: function() {
        if (!this.currentBlueprint) return null;
        
        const blueprint = this.blueprints[this.currentBlueprint];
        const stats = {
            maxHp: blueprint.baseStats.maxHp,
            attack: blueprint.baseStats.attack,
            defense: blueprint.baseStats.defense,
            maxEnergy: blueprint.baseStats.maxEnergy,
            speed: blueprint.baseStats.speed,
            evasion: 0
        };
        
        Object.keys(this.equippedParts).forEach(category => {
            const partName = this.equippedParts[category];
            const part = this.parts[category]?.[partName];
            
            if (part && part.stats) {
                Object.keys(part.stats).forEach(stat => {
                    if (stats.hasOwnProperty(stat)) {
                        stats[stat] += part.stats[stat];
                    }
                });
            }
        });
        
        stats.maxHp = Math.max(50, stats.maxHp);
        stats.attack = Math.max(10, stats.attack);
        stats.defense = Math.max(5, stats.defense);
        stats.maxEnergy = Math.max(50, stats.maxEnergy);
        stats.speed = Math.max(5, stats.speed);
        stats.evasion = Math.max(0, Math.min(80, stats.evasion));
        
        return stats;
    },
    
    createMechInstance: function(type, isPlayer) {
        const stats = this.calculateStats();
        
        const mech3D = GameScene.createMech(type, isPlayer);
        const weapon3D = GameScene.createWeapon(this.equippedParts.weapon, isPlayer);
        
        const position = isPlayer ? 
            new THREE.Vector3(-8, 2.5, 0) : 
            new THREE.Vector3(8, 2.5, 0);
        
        const mechInstance = {
            type: type,
            isPlayer: isPlayer,
            stats: { ...stats },
            hp: stats.maxHp,
            energy: stats.maxEnergy,
            attack: stats.attack,
            defense: stats.defense,
            maxHp: stats.maxHp,
            maxEnergy: stats.maxEnergy,
            speed: stats.speed,
            evasion: stats.evasion,
            weapon: this.equippedParts.weapon,
            mech3D: mech3D,
            weapon3D: weapon3D,
            position: position,
            buffs: [],
            shields: [],
            isDefending: false,
            isPoweredUp: false
        };
        
        if (isPlayer) {
            GameScene.playerMech = mech3D;
        } else {
            GameScene.enemyMech = mech3D;
        }
        
        return mechInstance;
    },
    
    getCurrentStats: function() {
        return this.calculateStats();
    },
    
    getEquippedParts: function() {
        return { ...this.equippedParts };
    },
    
    getPartsByCategory: function(category) {
        return this.parts[category] || {};
    },
    
    getBlueprints: function() {
        return this.blueprints;
    }
};
