const GameUI = {
    currentScreen: 'main-menu',
    
    screens: {
        'main-menu': 'main-menu',
        'instructions': 'instructions',
        'mech-select': 'mech-select',
        'mech-assemble': 'mech-assemble',
        'battle-screen': 'battle-screen',
        'result-screen': 'result-screen'
    },
    
    showScreen: function(screenName) {
        const allScreens = document.querySelectorAll('.menu-screen, .battle-screen');
        allScreens.forEach(screen => {
            screen.classList.remove('active');
        });
        
        const targetScreen = document.getElementById(screenName);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenName;
        }
    },
    
    selectPartTab: function(tabName) {
        const tabs = document.querySelectorAll('.tab-btn');
        tabs.forEach(tab => tab.classList.remove('active'));
        
        const activeTab = document.querySelector(`.tab-btn[onclick*="${tabName}"]`);
        if (activeTab) activeTab.classList.add('active');
        
        const partsLists = document.querySelectorAll('.parts-list');
        partsLists.forEach(list => list.style.display = 'none');
        
        const targetList = document.getElementById(`parts-${tabName}`);
        if (targetList) targetList.style.display = 'flex';
    },
    
    updateStatBars: function(mech) {
        const hpBar = document.getElementById('stat-hp');
        const atkBar = document.getElementById('stat-atk');
        const defBar = document.getElementById('stat-def');
        const energyBar = document.getElementById('stat-energy');
        
        const hpValue = document.getElementById('stat-hp-value');
        const atkValue = document.getElementById('stat-atk-value');
        const defValue = document.getElementById('stat-def-value');
        const energyValue = document.getElementById('stat-energy-value');
        
        if (hpBar) hpBar.style.width = `${(mech.maxHp / 150) * 100}%`;
        if (atkBar) atkBar.style.width = `${(mech.attack / 60) * 100}%`;
        if (defBar) defBar.style.width = `${(mech.defense / 50) * 100}%`;
        if (energyBar) energyBar.style.width = `${(mech.maxEnergy / 150) * 100}%`;
        
        if (hpValue) hpValue.textContent = mech.maxHp;
        if (atkValue) atkValue.textContent = mech.attack;
        if (defValue) defValue.textContent = mech.defense;
        if (energyValue) energyValue.textContent = mech.maxEnergy;
    },
    
    updateBattleUI: function(player, enemy) {
        const playerHpBar = document.getElementById('player1-hp');
        const playerEnergyBar = document.getElementById('player1-energy');
        const playerHpText = document.getElementById('player1-hp-text');
        const playerEnergyText = document.getElementById('player1-energy-text');
        
        const enemyHpBar = document.getElementById('player2-hp');
        const enemyEnergyBar = document.getElementById('player2-energy');
        const enemyHpText = document.getElementById('player2-hp-text');
        const enemyEnergyText = document.getElementById('player2-energy-text');
        
        if (playerHpBar) playerHpBar.style.width = `${(player.hp / player.maxHp) * 100}%`;
        if (playerEnergyBar) playerEnergyBar.style.width = `${(player.energy / player.maxEnergy) * 100}%`;
        if (playerHpText) playerHpText.textContent = `${Math.max(0, Math.floor(player.hp))}/${player.maxHp}`;
        if (playerEnergyText) playerEnergyText.textContent = `${Math.max(0, Math.floor(player.energy))}/${player.maxEnergy}`;
        
        if (enemyHpBar) enemyHpBar.style.width = `${(enemy.hp / enemy.maxHp) * 100}%`;
        if (enemyEnergyBar) enemyEnergyBar.style.width = `${(enemy.energy / enemy.maxEnergy) * 100}%`;
        if (enemyHpText) enemyHpText.textContent = `${Math.max(0, Math.floor(enemy.hp))}/${enemy.maxHp}`;
        if (enemyEnergyText) enemyEnergyText.textContent = `${Math.max(0, Math.floor(enemy.energy))}/${enemy.maxEnergy}`;
    },
    
    addBattleLog: function(message, type = 'normal') {
        const logContainer = document.getElementById('battle-log');
        if (!logContainer) return;
        
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry ${type}`;
        logEntry.textContent = message;
        
        logContainer.appendChild(logEntry);
        logContainer.scrollTop = logContainer.scrollHeight;
        
        while (logContainer.children.length > 20) {
            logContainer.removeChild(logContainer.firstChild);
        }
    },
    
    clearBattleLog: function() {
        const logContainer = document.getElementById('battle-log');
        if (logContainer) {
            logContainer.innerHTML = '<div class="log-entry">战斗开始！</div>';
        }
    },
    
    showResult: function(victory, stats) {
        const titleElement = document.getElementById('result-title');
        const messageElement = document.getElementById('result-message');
        
        if (titleElement) {
            titleElement.textContent = victory ? '战斗胜利！' : '战斗失败...';
            titleElement.className = victory ? 'victory' : 'defeat';
        }
        
        if (messageElement) {
            messageElement.textContent = victory ? '你击败了AI机甲战士！' : '你的机甲被摧毁了...';
        }
        
        const damageStat = document.getElementById('result-damage');
        const takenStat = document.getElementById('result-taken');
        const skillsStat = document.getElementById('result-skills');
        
        if (damageStat) damageStat.textContent = stats.damageDealt || 0;
        if (takenStat) takenStat.textContent = stats.damageTaken || 0;
        if (skillsStat) skillsStat.textContent = stats.skillsUsed || 0;
        
        this.showScreen('result-screen');
    },
    
    updatePartStatus: function(category, partName) {
        const partsList = document.getElementById(`parts-${category}`);
        if (!partsList) return;
        
        const parts = partsList.querySelectorAll('.part-item');
        parts.forEach(part => {
            const statusEl = part.querySelector('.part-status');
            if (part.textContent.includes(partName) || 
                part.getAttribute('onclick')?.includes(partName)) {
                if (statusEl) {
                    statusEl.textContent = '已装备';
                    statusEl.classList.add('equipped');
                }
            } else {
                if (statusEl) {
                    statusEl.textContent = '可装备';
                    statusEl.classList.remove('equipped');
                }
            }
        });
    },
    
    init: function() {
        document.addEventListener('keydown', (e) => {
            if (this.currentScreen !== 'battle-screen') return;
            
            switch(e.key) {
                case '1':
                    Game.useSkill('attack');
                    break;
                case '2':
                    Game.useSkill('defend');
                    break;
                case '3':
                    Game.useSkill('power');
                    break;
                case '4':
                    Game.useSkill('ultimate');
                    break;
                case ' ':
                    e.preventDefault();
                    Game.useSkill('attack');
                    break;
            }
        });
    }
};
