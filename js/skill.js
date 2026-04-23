const SkillSystem = {
    skills: {
        attack: {
            name: '攻击',
            key: '1',
            energyCost: 0,
            cooldown: 500,
            description: '使用当前武器进行攻击',
            icon: '⚔️'
        },
        defend: {
            name: '防御',
            key: '2',
            energyCost: 15,
            cooldown: 3000,
            duration: 2000,
            description: '激活护盾，减少50%伤害',
            icon: '🛡️'
        },
        power: {
            name: '爆气',
            key: '3',
            energyCost: 25,
            cooldown: 5000,
            duration: 3000,
            description: '短时间内攻击力提升50%',
            icon: '⚡'
        },
        ultimate: {
            name: '大招',
            key: '4',
            energyCost: 50,
            cooldown: 10000,
            damageMultiplier: 3,
            description: '释放毁灭性终极攻击',
            icon: '💥'
        }
    },
    
    cooldowns: {
        attack: 0,
        defend: 0,
        power: 0,
        ultimate: 0
    },
    
    canUseSkill: function(skillType, attacker, currentTime) {
        const skill = this.skills[skillType];
        if (!skill) return { success: false, reason: '技能不存在' };
        
        if (currentTime < this.cooldowns[skillType]) {
            return { success: false, reason: '技能冷却中' };
        }
        
        if (attacker.energy < skill.energyCost) {
            return { success: false, reason: '能量不足' };
        }
        
        return { success: true };
    },
    
    useSkill: function(skillType, attacker, target, currentTime) {
        const canUse = this.canUseSkill(skillType, attacker, currentTime);
        if (!canUse.success) return canUse;
        
        const skill = this.skills[skillType];
        
        attacker.energy -= skill.energyCost;
        this.cooldowns[skillType] = currentTime + skill.cooldown;
        
        switch(skillType) {
            case 'attack':
                return this.executeAttack(attacker, target, currentTime);
                
            case 'defend':
                return this.executeDefend(attacker, skill);
                
            case 'power':
                return this.executePower(attacker, skill);
                
            case 'ultimate':
                return this.executeUltimate(attacker, target, skill);
                
            default:
                return { success: false, reason: '未知技能' };
        }
    },
    
    executeAttack: function(attacker, target, currentTime) {
        WeaponSystem.equipWeapon(attacker.weapon);
        
        const result = WeaponSystem.attack(
            {
                ...attacker,
                position: attacker.position,
                attack: attacker.isPoweredUp ? attacker.attack * 1.5 : attacker.attack
            },
            { position: target.position },
            currentTime
        );
        
        if (result.success) {
            let damage = result.damage;
            
            if (target.isDefending) {
                damage *= 0.5;
            }
            
            damage = Math.max(1, damage - target.defense * 0.3);
            
            if (Math.random() * 100 < target.evasion) {
                return {
                    success: true,
                    skill: 'attack',
                    evaded: true,
                    damage: 0,
                    message: '攻击被闪避！'
                };
            }
            
            target.hp -= damage;
            
            if (GameScene && target.position) {
                GameScene.createExplosion(
                    new THREE.Vector3(
                        target.position.x + (Math.random() - 0.5) * 2,
                        target.position.y + Math.random() * 2,
                        target.position.z + (Math.random() - 0.5) * 2
                    ),
                    attacker.isPlayer ? 0x4a9eff : 0xff6b9d
                );
            }
            
            return {
                success: true,
                skill: 'attack',
                damage: damage,
                weapon: result.weapon,
                message: `造成 ${Math.floor(damage)} 点伤害`
            };
        }
        
        return result;
    },
    
    executeDefend: function(attacker, skill) {
        attacker.isDefending = true;
        
        if (GameScene && attacker.mech3D) {
            const shield = GameScene.createShield(attacker.mech3D, attacker.isPlayer);
            shield.isShield = true;
            GameScene.particles.push(shield);
            attacker.shields.push(shield);
        }
        
        setTimeout(() => {
            attacker.isDefending = false;
        }, skill.duration);
        
        return {
            success: true,
            skill: 'defend',
            duration: skill.duration,
            message: '护盾已激活！'
        };
    },
    
    executePower: function(attacker, skill) {
        attacker.isPoweredUp = true;
        
        if (GameScene && attacker.mech3D && attacker.mech3D.group) {
            const group = attacker.mech3D.group;
            if (group.children) {
                group.children.forEach(child => {
                    if (child.material) {
                        if (child.material.emissive) {
                            child.material.emissiveIntensity = 1;
                        }
                    }
                });
            }
        }
        
        setTimeout(() => {
            attacker.isPoweredUp = false;
            if (attacker.mech3D && attacker.mech3D.group) {
                const group = attacker.mech3D.group;
                if (group.children) {
                    group.children.forEach(child => {
                        if (child.material && child.material.emissive) {
                            child.material.emissiveIntensity = 0.3;
                        }
                    });
                }
            }
        }, skill.duration);
        
        return {
            success: true,
            skill: 'power',
            duration: skill.duration,
            message: '爆气！攻击力提升50%！'
        };
    },
    
    executeUltimate: function(attacker, target, skill) {
        let damage = attacker.attack * skill.damageMultiplier;
        
        if (target.isDefending) {
            damage *= 0.5;
        }
        
        damage = Math.max(1, damage - target.defense * 0.2);
        
        if (Math.random() * 100 < target.evasion * 0.5) {
            return {
                success: true,
                skill: 'ultimate',
                evaded: true,
                damage: 0,
                message: '大招被闪避！'
            };
        }
        
        target.hp -= damage;
        
        if (GameScene && target.position) {
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    GameScene.createExplosion(
                        new THREE.Vector3(
                            target.position.x + (Math.random() - 0.5) * 4,
                            target.position.y + Math.random() * 3,
                            target.position.z + (Math.random() - 0.5) * 4
                        ),
                        attacker.isPlayer ? 0x00ffff : 0xff00ff
                    );
                }, i * 100);
            }
        }
        
        return {
            success: true,
            skill: 'ultimate',
            damage: damage,
            message: `大招！造成 ${Math.floor(damage)} 点伤害！`
        };
    },
    
    getSkillCooldown: function(skillType, currentTime) {
        const remaining = this.cooldowns[skillType] - currentTime;
        return Math.max(0, remaining);
    },
    
    resetCooldowns: function() {
        Object.keys(this.cooldowns).forEach(key => {
            this.cooldowns[key] = 0;
        });
    },
    
    getAllSkills: function() {
        return { ...this.skills };
    }
};
