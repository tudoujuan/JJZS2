const BattleSystem = {
    player: null,
    enemy: null,
    isActive: false,
    battleStats: {
        damageDealt: 0,
        damageTaken: 0,
        skillsUsed: 0
    },
    animationLoop: null,
    lastUpdate: 0,
    
    init: function(playerMech, enemyMech) {
        this.player = playerMech;
        this.enemy = enemyMech;
        this.isActive = true;
        this.battleStats = {
            damageDealt: 0,
            damageTaken: 0,
            skillsUsed: 0
        };
        
        SkillSystem.resetCooldowns();
        WeaponSystem.lastAttackTime = 0;
        
        if (GameUI) {
            GameUI.clearBattleLog();
            GameUI.addBattleLog('战斗开始！');
        }
        
        AISystem.init(enemyMech, playerMech);
        
        if (GameUI) {
            GameUI.addBattleLog(`AI风格：${AISystem.getPersonalityName()}`);
        }
        
        this.startLoop();
    },
    
    startLoop: function() {
        this.lastUpdate = Date.now();
        
        const loop = () => {
            if (!this.isActive) return;
            
            const currentTime = Date.now();
            const deltaTime = currentTime - this.lastUpdate;
            
            if (deltaTime >= 100) {
                this.update(currentTime);
                this.lastUpdate = currentTime;
            }
            
            this.animationLoop = requestAnimationFrame(loop);
        };
        
        loop();
    },
    
    update: function(currentTime) {
        if (this.player && this.player.energy < this.player.maxEnergy) {
            this.player.energy = Math.min(this.player.maxEnergy, this.player.energy + 0.5);
        }
        
        if (this.enemy && this.enemy.energy < this.enemy.maxEnergy) {
            this.enemy.energy = Math.min(this.enemy.maxEnergy, this.enemy.energy + 0.5);
        }
        
        AISystem.update(currentTime);
        
        if (GameScene) {
            GameScene.updateEffects();
        }
        
        if (GameUI) {
            GameUI.updateBattleUI(this.player, this.enemy);
        }
    },
    
    playerAttack: function(skillType) {
        if (!this.isActive || !this.player || !this.enemy) return;
        
        const currentTime = Date.now();
        const result = SkillSystem.useSkill(skillType, this.player, this.enemy, currentTime);
        
        if (result.success) {
            this.battleStats.skillsUsed++;
            
            let message = '';
            
            switch(result.skill) {
                case 'attack':
                    if (result.evaded) {
                        message = '你的攻击被闪避！';
                    } else {
                        message = `你发动攻击，造成 ${Math.floor(result.damage)} 点伤害`;
                        this.battleStats.damageDealt += result.damage;
                    }
                    break;
                    
                case 'defend':
                    message = '护盾已激活！';
                    break;
                    
                case 'power':
                    message = '爆气！攻击力提升50%！';
                    break;
                    
                case 'ultimate':
                    if (result.evaded) {
                        message = '你的大招被闪避！';
                    } else {
                        message = `大招！造成 ${Math.floor(result.damage)} 点伤害！`;
                        this.battleStats.damageDealt += result.damage;
                    }
                    break;
            }
            
            if (GameUI) {
                GameUI.addBattleLog(message, 'player');
            }
            
            if (GameUI) {
                GameUI.updateBattleUI(this.player, this.enemy);
            }
            
            this.checkBattleEnd();
        } else {
            if (GameUI) {
                GameUI.addBattleLog(result.reason, 'player');
            }
        }
        
        return result;
    },
    
    checkBattleEnd: function() {
        if (this.player.hp <= 0) {
            this.endBattle(false);
        } else if (this.enemy.hp <= 0) {
            this.endBattle(true);
        }
    },
    
    endBattle: function(victory) {
        this.isActive = false;
        
        if (this.animationLoop) {
            cancelAnimationFrame(this.animationLoop);
            this.animationLoop = null;
        }
        
        if (GameUI) {
            if (victory) {
                GameUI.addBattleLog('战斗胜利！', 'damage');
            } else {
                GameUI.addBattleLog('战斗失败...', 'enemy');
            }
        }
        
        setTimeout(() => {
            if (GameUI) {
                GameUI.showResult(victory, {
                    damageDealt: Math.floor(this.battleStats.damageDealt),
                    damageTaken: Math.floor(this.battleStats.damageTaken),
                    skillsUsed: this.battleStats.skillsUsed
                });
            }
        }, 1500);
    },
    
    getBattleStats: function() {
        return { ...this.battleStats };
    },
    
    reset: function() {
        this.isActive = false;
        this.player = null;
        this.enemy = null;
        
        if (this.animationLoop) {
            cancelAnimationFrame(this.animationLoop);
            this.animationLoop = null;
        }
        
        this.battleStats = {
            damageDealt: 0,
            damageTaken: 0,
            skillsUsed: 0
        };
        
        AISystem.reset();
    }
};
