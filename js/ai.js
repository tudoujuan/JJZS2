const AISystem = {
    aiMech: null,
    playerMech: null,
    lastActionTime: 0,
    actionCooldown: 1500,
    difficulty: 'normal',
    
    personalityTypes: {
        aggressive: {
            name: '激进型',
            attackBias: 0.7,
            defendBias: 0.1,
            powerBias: 0.15,
            ultimateBias: 0.05
        },
        defensive: {
            name: '防御型',
            attackBias: 0.4,
            defendBias: 0.35,
            powerBias: 0.15,
            ultimateBias: 0.1
        },
        balanced: {
            name: '平衡型',
            attackBias: 0.5,
            defendBias: 0.2,
            powerBias: 0.2,
            ultimateBias: 0.1
        }
    },
    
    currentPersonality: 'balanced',
    
    init: function(aiMech, playerMech, difficulty = 'normal') {
        this.aiMech = aiMech;
        this.playerMech = playerMech;
        this.difficulty = difficulty;
        
        const personalities = ['aggressive', 'defensive', 'balanced'];
        this.currentPersonality = personalities[Math.floor(Math.random() * personalities.length)];
        
        if (difficulty === 'easy') {
            this.actionCooldown = 2000;
        } else if (difficulty === 'hard') {
            this.actionCooldown = 1000;
        }
        
        this.lastActionTime = 0;
    },
    
    update: function(currentTime) {
        if (!this.aiMech || !this.playerMech) return;
        
        if (this.aiMech.hp <= 0 || this.playerMech.hp <= 0) return;
        
        if (currentTime - this.lastActionTime < this.actionCooldown) return;
        
        this.lastActionTime = currentTime;
        this.decideAndAct(currentTime);
    },
    
    decideAndAct: function(currentTime) {
        const personality = this.personalityTypes[this.currentPersonality];
        const aiHPRatio = this.aiMech.hp / this.aiMech.maxHp;
        const playerHPRatio = this.playerMech.hp / this.playerMech.maxHp;
        
        let finalAttackBias = personality.attackBias;
        let finalDefendBias = personality.defendBias;
        let finalPowerBias = personality.powerBias;
        let finalUltimateBias = personality.ultimateBias;
        
        if (aiHPRatio < 0.3) {
            finalDefendBias += 0.2;
            finalAttackBias -= 0.1;
        }
        
        if (aiHPRatio > 0.7 && playerHPRatio < 0.5) {
            finalUltimateBias += 0.1;
        }
        
        const total = finalAttackBias + finalDefendBias + finalPowerBias + finalUltimateBias;
        finalAttackBias /= total;
        finalDefendBias /= total;
        finalPowerBias /= total;
        finalUltimateBias /= total;
        
        const rand = Math.random();
        let selectedSkill = null;
        
        if (rand < finalAttackBias) {
            selectedSkill = 'attack';
        } else if (rand < finalAttackBias + finalDefendBias) {
            selectedSkill = 'defend';
        } else if (rand < finalAttackBias + finalDefendBias + finalPowerBias) {
            selectedSkill = 'power';
        } else {
            selectedSkill = 'ultimate';
        }
        
        const canUse = SkillSystem.canUseSkill(selectedSkill, this.aiMech, currentTime);
        
        if (!canUse.success) {
            selectedSkill = 'attack';
        }
        
        this.executeSkill(selectedSkill, currentTime);
    },
    
    executeSkill: function(skillType, currentTime) {
        if (!this.aiMech || !this.playerMech) return;
        
        const result = SkillSystem.useSkill(
            skillType,
            this.aiMech,
            this.playerMech,
            currentTime
        );
        
        if (result.success) {
            let message = '';
            
            switch(result.skill) {
                case 'attack':
                    if (result.evaded) {
                        message = `AI攻击被闪避！`;
                    } else {
                        message = `AI发动攻击，造成 ${Math.floor(result.damage)} 点伤害`;
                    }
                    break;
                    
                case 'defend':
                    message = 'AI激活护盾！';
                    break;
                    
                case 'power':
                    message = 'AI爆气！攻击力提升！';
                    break;
                    
                case 'ultimate':
                    if (result.evaded) {
                        message = 'AI的大招被闪避！';
                    } else {
                        message = `AI释放大招，造成 ${Math.floor(result.damage)} 点伤害！`;
                    }
                    break;
            }
            
            if (GameUI) {
                GameUI.addBattleLog(message, 'enemy');
            }
            
            if (result.damage && !result.evaded) {
                BattleSystem.damageDealt += result.damage;
            }
            
            if (GameUI) {
                GameUI.updateBattleUI(this.playerMech, this.aiMech);
            }
            
            this.checkBattleEnd();
        }
    },
    
    checkBattleEnd: function() {
        if (this.playerMech.hp <= 0) {
            BattleSystem.endBattle(false);
        } else if (this.aiMech.hp <= 0) {
            BattleSystem.endBattle(true);
        }
    },
    
    getPersonalityName: function() {
        return this.personalityTypes[this.currentPersonality].name;
    },
    
    reset: function() {
        this.aiMech = null;
        this.playerMech = null;
        this.lastActionTime = 0;
        this.currentPersonality = 'balanced';
        SkillSystem.resetCooldowns();
    }
};
