const WeaponSystem = {
    weapons: {
        missile: {
            name: '弹道导弹',
            type: 'missile',
            damage: 25,
            energyCost: 0,
            cooldown: 1500,
            range: 30,
            description: '基础远程武器，不消耗能量',
            projectileType: 'missile'
        },
        plasma: {
            name: '等离子炮',
            type: 'plasma',
            damage: 40,
            energyCost: 20,
            cooldown: 2500,
            range: 35,
            description: '高能武器，造成大量伤害但消耗能量',
            projectileType: 'plasma'
        },
        laser: {
            name: '激光剑',
            type: 'laser',
            damage: 30,
            energyCost: 5,
            cooldown: 800,
            range: 20,
            description: '近战武器，攻击速度快',
            projectileType: 'laser'
        }
    },
    
    equipped: null,
    lastAttackTime: 0,
    
    equipWeapon: function(weaponType) {
        const weapon = this.weapons[weaponType];
        if (weapon) {
            this.equipped = weaponType;
            return weapon;
        }
        return null;
    },
    
    canAttack: function(currentTime) {
        if (!this.equipped) return false;
        
        const weapon = this.weapons[this.equipped];
        return currentTime - this.lastAttackTime >= weapon.cooldown;
    },
    
    attack: function(attacker, target, currentTime) {
        if (!this.canAttack(currentTime)) {
            return { success: false, reason: '冷却中' };
        }
        
        const weapon = this.weapons[this.equipped];
        
        if (attacker.energy < weapon.energyCost) {
            return { success: false, reason: '能量不足' };
        }
        
        this.lastAttackTime = currentTime;
        attacker.energy -= weapon.energyCost;
        
        const baseDamage = weapon.damage;
        const finalDamage = baseDamage + (attacker.attack * 0.3);
        
        if (GameScene && attacker.position && target.position) {
            const projectile = GameScene.createProjectile(
                attacker.position,
                target.position,
                weapon.projectileType
            );
            projectile.isProjectile = true;
            GameScene.particles.push(projectile);
        }
        
        return {
            success: true,
            damage: finalDamage,
            weapon: weapon
        };
    },
    
    getWeaponStats: function(weaponType) {
        return this.weapons[weaponType] || null;
    },
    
    getAllWeapons: function() {
        return this.weapons;
    }
};
