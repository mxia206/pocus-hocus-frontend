  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const joinScreen = document.getElementById("joinScreen");
  const gameScreen = document.getElementById("gameScreen");
  const icons = document.querySelectorAll('.class-icon');

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  console.log("[Client] Starting game...");

  //activate join screen and stylesheet
  document.getElementById('joinStyle').disabled = false;
  joinScreen.style.display = "flex";

  const socket = new WebSocket("https://circle-game-5y2k.onrender.com");
  let lastMoveSendTime = 0;
  const sendInterval = 100;
  console.log("WebSocket URL:", socket.url);

  // load sprites
  
  let lBall = new Image();
  
  lBall.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/lightgbalal-removebg-preview.png?v=1748924267188"
  let treeObst = new Image();
  treeObst.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/oie_bpOCRYVaTNsn-removebg-preview.png?v=1748497739007"
  
  let lightningSpark = new Image();
  lightningSpark.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/44bc5fa1-9adf-4290-b0df-816e0d576672.image.png?v=1748798872255";

  let lightningBolt = new Image();
  lightningBolt.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/b6c0c379-bc85-44c9-a135-9280841be720.image.png?v=1748823453188";

  let earthCrack = new Image();
  earthCrack.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/earthcracks-removebg-preview.png?v=1748567123928"
  
  let enhancedBlade = new Image();
  enhancedBlade.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/enhanced%20sword.png?v=1748591820885"

  let ballState1 = new Image();
  ballState1.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/state1-removebg-preview.png?v=1748730472993";

  let ballState2 = new Image();
  ballState2.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/state2-removebg-preview.png?v=1748730476618";

  let ballState3 = new Image();
  ballState3.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/state3-removebg-preview.png?v=1748730481326";
  
  let ballState4 = new Image();
  ballState4.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/state4-removebg-preview.png?v=1748730486660";

  let ballState5 = new Image();
  ballState5.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/state5-removebg-preview.png?v=1748730491676";

  let ballState6 = new Image();
  ballState6.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/state6-removebg-preview.png?v=1748730497239";

  let fireballStates = [ballState1, ballState2, ballState3,ballState4, ballState5,ballState6];
  let smallFireBall = new Image();
  smallFireBall.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/oie_AtyTBKO1EJDV-removebg-preview.png?v=1748495050345"
  
  let mediumFireBall = new Image();
  smallFireBall.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/oie_AtyTBKO1EJDV-removebg-preview.png?v=1748495050345"

  let clusterFireBall = new Image();
  smallFireBall.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/oie_AtyTBKO1EJDV-removebg-preview.png?v=1748495050345"
  
  let bloodDagger = new Image();
  bloodDagger.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/bloodblade.png?v=1748494557111"

  const iceSword = new Image();
  iceSword.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/ca728659-7a5b-4392-a495-4e678bb0a01a.png?v=1748420111369"

  const swordImage = new Image();
  swordImage.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/output-onlinepngtools.png?v=1748417360712";

  const armor = new Image();
  armor.src = "https://cdn.glitch.global/b59a5202-115f-4ef3-9f97-61b9ca1a51bc/stone_armor_centered.png?v=1748418528479"
  let playerId = null;
  let gameStartTime = 0;
  let players = {};
  let projectiles = {};
  let obstacles = {};
  let zoom = 0.9;

  let x_vel = 0;
  let y_vel = 0;
  let direction = 0;

  let pressed = {};  

  //join screen stuff
  let selectedClass = "ice";

  const selectClass = (icon) => {
    icons.forEach(i => i.classList.remove('selected'));
    icon.classList.add('selected');
    selectedClass = icon.dataset.class;
    console.log("Selected:", selectedClass);
  };

  icons.forEach(icon => {
    icon.addEventListener('click', () => selectClass(icon));
  });
  window.addEventListener("DOMContentLoaded", () => {
    const defaultIcon = document.querySelector('.class-icon.ice');
    if (defaultIcon) selectClass(defaultIcon);
  });

  document.getElementById("join-btn").addEventListener("click", () => {
        if (socket.readyState === WebSocket.CONNECTING) {
           alert("Websocket not connected, wait or reload");
            return;
        }
        if (socket.readyState === WebSocket.CLOSED) {
           alert("Error: Websocket closed, please reload");
            return;
        }
        const name = document.getElementById("name-input").value.trim();
        // Send class selection to server
        socket.send(JSON.stringify({
            type: "join",
            class: selectedClass,
            name: name
        }));
        // Switch to game screen
        joinScreen.style.display = "none";
        document.getElementById('joinStyle').disabled = true;
        document.getElementById('gameStyle').disabled = false;
        gameScreen.style.display = "flex";
        // Start game logic here
        gameStartTime = Date.now();
        gameLoop();
    });

  //game events

  // chat
  let chatMsg = document.getElementById("chatMsg"); 
  let chatWindow = false;
  
  document.addEventListener("keydown", (e) => {
    pressed[e.key] = true;

    //send skill1 attack packet
    if (e.key == "q" && !chatWindow) {
      const firePacket = JSON.stringify({ type: "attack", move: "skill1",  dir: direction });
      socket.send(firePacket);
    }
    //send skill2 attack packet
    if (e.key == "e" && !chatWindow) {
      const firePacket = JSON.stringify({ type: "attack", move: "skill2", dir: direction });
      socket.send(firePacket);
    }
    //send skill3 attack packet
    if (e.key == "f" && !chatWindow) {
      const firePacket = JSON.stringify({ type: "attack", move: "skill3", dir: direction });
      socket.send(firePacket);
    }
    find_dir();
  });

  document.addEventListener("keyup", (e) => {
    pressed[e.key] = false;
    find_dir();
  });

  document.addEventListener('mousemove', (e) => {
    var rect = canvas.getBoundingClientRect();
    let pl = players[playerId];
    if (pl == null) return;
    let mouse_pos = {
          x: (e.clientX - rect.left) / (rect.right - rect.left) * canvas.width + pl.renderX - canvas.width/2,
          y: (e.clientY - rect.top) / (rect.bottom - rect.top) * canvas.height + pl.renderY - canvas.height/2,
      };
    //console.log("player: " + pl.renderX + " " + pl.renderY);
    //console.log("mouse: " + mouse_pos.x + " " + mouse_pos.y);
    if (players[playerId] != null) {
      direction = Math.atan2(mouse_pos.y-pl.renderY, mouse_pos.x-pl.renderX);
    }

  });

  //send basic attack packet
  document.addEventListener("mousedown", (e) => {
      const hitPacket = JSON.stringify({ type: "attack", move: "basicMelee", dir: direction});
        socket.send(hitPacket);
  });

  document.addEventListener("wheel",  (e) => {
    if (e.deltaY > 0) {
      zoom = Math.min(2.0, zoom+0.05);
    } else if (e.deltaY < 0) {
      zoom = Math.max(0.2, zoom-0.05);
    }
  });


  function find_dir () {
      x_vel = 0;
      y_vel = 0;
      if (pressed["ArrowUp"] || pressed["w"] && !chatWindow) {
        y_vel--;
      } 
      if (pressed["ArrowDown"] || pressed["s"] && !chatWindow)  {
        y_vel++;
      }
      if (pressed["ArrowLeft"] || pressed["a"] && !chatWindow) {
        x_vel--;
      } 
      if (pressed["ArrowRight"] || pressed["d"] && !chatWindow) {
        x_vel++;
      }
  }

  socket.onopen = () => {
    console.log("[WebSocket] Connected to backend!");
  };

  socket.onclose = () => {
    console.log("[WebSocket] Disconnected from backend.");
  };

  socket.onerror = (e) => {
    console.error("[WebSocket] Error:", e);
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.type === "init") {
      playerId = data.id;
      console.log("[Init] Player ID:", playerId);
    }
    const now = Date.now();

    //process player updates
    if (data.type === "players") {
      data.players.forEach((p) => {
        if (!players[p.id]) {
          players[p.id] = {
            x: p.x,
            y: p.y,
            last_x: p.last_x,
            last_y: p.last_y,
            renderX: p.x,
            renderY: p.y,
            dir : p.dir,
            last_dir : p.last_dir,
            health: p.health,
            mana: p.mana,
            name: p.name || "unnamed",
            gameClass: p.gameClass,
            killCount: p.killCount,
            //player effects
            isHitting: p.isHitting,
            isInvincible: p.isInvincible,
            basicEnhanced: p.basicEnhanced,
            isFrenzy: p.isFrenzy,
            isLightningSpeed: p.isLightningSpeed,
            //skill cds
            skill1cd: p.skill1cd,
            skill2cd: p.skill2cd,
            skill3cd: p.skill3cd,
            timeFromLastHit : p.timeFromLastHit,
            
            lastUpdateTime: now,
          };
        } else {
          players[p.id].last_x = p.last_x;
          players[p.id].last_y = p.last_y;
          players[p.id].x = p.x;
          players[p.id].y = p.y;
          players[p.id].dir = p.dir;
          players[p.id].last_dir = p.last_dir;
          players[p.id].health = p.health,
          players[p.id].mana = p.mana,
          players[p.id].name = p.name || "unnamed";
          players[p.id].killcount = p.killcount;
          players[p.id].lastUpdateTime = now;
          //player effects
          players[p.id].isHitting = p.isHitting;
          players[p.id].isInvincible = p.isInvincible;
          players[p.id].basicEnhanced = p.basicEnhanced;
          players[p.id].isFrenzy = p.isFrenzy;
          players[p.id].isLightningSpeed = p.isLightningSpeed;
          //skill cooldowns
          players[p.id].skill1cd = p.skill1cd;
          players[p.id].skill2cd = p.skill2cd;
          players[p.id].skill3cd = p.skill3cd;
          players[p.id].timeFromLastHit = p.timeFromLastHit;
        }
      });
      //check if players are no longer in the game
      for (const pl in players) {
          if (players[pl].lastUpdateTime !== now) {
            delete players[pl];
          }
      }
    }

    //process projectile updates
    if (data.type === "projectiles") {
      data.projectiles.forEach((p) => {
        if (!projectiles[p.id]) {
          projectiles[p.id] = {
            x: p.x,
            y: p.y,
            last_x: p.last_x,
            last_y: p.last_y,
            renderX: p.x,
            renderY: p.y,
            type: p.type,
            dir: p.dir,
            radius: p.radius,
            lastUpdateTime: now
          };
        } else {
          projectiles[p.id].last_x = p.last_x;
          projectiles[p.id].last_y = p.last_y;
          projectiles[p.id].x = p.x;
          projectiles[p.id].y = p.y;
          projectiles[p.id].dir = p.dir;
          projectiles[p.id].radius = p.radius;
          projectiles[p.id].lastUpdateTime = now;
        }
      });
      //check if projectiles no longer exist
      for (const proj in projectiles) {
        if (projectiles[proj].lastUpdateTime !== now) {
          delete projectiles[proj];
        }
      }
    }
    //process obstacle initialization
    if (data.type === "obstacles") {
      data.obstacles.forEach((p) => {
        if (!obstacles[p.id]) {
          obstacles[p.id] = {
            x: p.x,
            y: p.y,
            renderX: p.x,
            renderY: p.y,
            radius: p.radius,
          };
        }
      });
    }
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function lerpAngle(a, b, t) { // find mallest angle diff to fix wrapping problem
    let c = b - a;
    while(c < - Math.PI) c+= Math.PI * 2;
    while(c > Math.PI) c-= Math.PI * 2;
    return a + c * t;
  }

  let prev = 0;


  function gameLoop() {
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const now = Date.now();
    const serverTickRate = 100; 

    //check if you're dead
    if (now - 2000 > gameStartTime && players[playerId] == null) {
        // Switch to join screen
        gameScreen.style.display = "none";
        document.getElementById('gameStyle').disabled = true;
        document.getElementById('joinStyle').disabled = false;
        setTimeout(function(){joinScreen.style.display = "flex"}, 1000);
        //exit
        return;
    }
    //scope effect
    if (players[playerId]) {
        ctx.save();
        ctx.scale(zoom, zoom);
        ctx.translate((1.0/zoom-1)/2*canvas.width, (1.0/zoom-1)/2*canvas.height);
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (players[playerId]) {
      ctx.save();
      ctx.translate(-players[playerId].renderX + canvas.width/2, -players[playerId].renderY + canvas.height/2);
    }
    //draw background
    ctx.fillStyle = "green";
    ctx.fillRect(0,0,4000,4000);
    //draw projectiles
    for (const [id, p] of Object.entries(projectiles)) {
      const elapsed = now - p.lastUpdateTime;
      const t = Math.min(elapsed / serverTickRate, 1);
      const fballImage = new Image();

      p.renderX = lerp(p.last_x, p.x, t);
      p.renderY = lerp(p.last_y, p.y, t);
      const screenX = p.renderX;
      const screenY = p.renderY;

      

      let p_height; let p_width;

      switch (p.type) {
        case "lightningball":
          p_height = p_width = p.radius * 2;

          if (!p.spinAngle) p.spinAngle = 0;
          if (!p.lastSpinTime) p.lastSpinTime = now;
          let spinDeltaL = (now - p.lastSpinTime) / 1000;
          p.lastSpinTime = now;
          let spinSpeedL = Math.PI * 2;
          p.spinAngle += spinDeltaL * spinSpeedL;
          p.renderSpin = p.renderSpin ?? p.spinAngle;
          p.renderSpin = lerp(p.renderSpin, p.spinAngle, 0.15);

          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(p.renderSpin);

          let glow = ctx.createRadialGradient(0, 0, 0, 0, 0, p.radius*1.5);
          glow.addColorStop(0, "rgba(255, 255, 180, 0.9)");
          glow.addColorStop(1, "rgba(0, 150, 255, 0.15)");
  
          ctx.beginPath();
          ctx.arc(0, 0, p.radius*1.5, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
          ctx.closePath();

          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
          ctx.fill();
          ctx.closePath();

          ctx.restore();
          break;
        case "lightningbolt":
          p_height = 100;
          p_width = 300;

          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(p.dir); 
          ctx.drawImage(lightningBolt, -p_width / 2-80, -p_height / 2, p_width, p_height);
          ctx.restore();
          break;
        case "lightningspark":
          p_height = p_width = p.radius * 15;
          ctx.drawImage(lightningSpark, screenX-p.radius-32, screenY-p.radius-32, p_width, p_height);
          break;
        case "shockwave":
          p_height = p_width = p.radius * 2;
          ctx.beginPath();
          ctx.arc(screenX, screenY, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(100, 80, 60, 0.5)";
          ctx.fill();
          ctx.closePath();
          ctx.drawImage(earthCrack, screenX - p.radius + 15, screenY - p.radius -18, p_width, p_height);
          break;  
        case "icicle":
          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(p.dir);
          ctx.beginPath();
          ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = "white";
          ctx.fill();
          ctx.closePath();
          ctx.restore();
          break;
        case "snowstorm":
          p_height = p_width = p.radius * 2;
          ctx.beginPath();
          ctx.arc(screenX, screenY, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(180, 230, 255, 0.2)";
          ctx.fill();
          ctx.closePath();
          for (let i = 0; i < 15; i++) {
            let angle = (now / 300) + (i * (Math.PI * 2 / 15));
            let r = p.radius - (i % 2) * 10;
            let fx = screenX + Math.cos(angle) * r;
            let fy = screenY + Math.sin(angle) * r;
            ctx.beginPath();
            ctx.arc(fx, fy, 2, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(240, 240, 255, 0.9)";
            ctx.fill();
            ctx.closePath();
          }
          break;
        case "bloodblade":
          
          p_height = 30;
          p_width = 30;

          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(p.dir); 
          ctx.drawImage(bloodDagger, -p_width / 2, -p_height / 2, p_width, p_height);
          ctx.restore();
          break;
        case "iceblade":
          ctx.beginPath();
          ctx.arc(screenX, screenY, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(0, 255, 255, 0.2)";
          ctx.fill();
          ctx.closePath();
          if (!p.spinAngle) p.spinAngle = 0;
          if (!p.lastSpinTime) p.lastSpinTime = now;
          let spinDelta = (now - p.lastSpinTime) / 1000;
          p.lastSpinTime = now;
          let spinSpeed = Math.PI * 4;
          p.spinAngle += spinDelta * spinSpeed;
          p.renderSpin = p.renderSpin ?? p.spinAngle;
          p.renderSpin = lerp(p.renderSpin, p.spinAngle, 0.2);
          p_height = 100;
          p_width = 100;
          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(p.renderSpin);
          ctx.drawImage(iceSword, -p_width / 2, -p_height / 2, p_width, p_height);
          ctx.restore();
          break;
        case "fireball":
          p_height = 60;
          p_width = 60; 
          let frame = fireballStates[Math.floor(now / 100) % fireballStates.length];
          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(p.dir);
          ctx.drawImage(frame, -p_width / 2, -p_height / 2, p_width, p_height);
          ctx.restore();
          break;
        case "chonkyfireball":
          p_height = 90;
          p_width = 90; 
          let frame1 = fireballStates[Math.floor(now / 100) % fireballStates.length];
          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(p.dir);
          ctx.drawImage(frame1, -p_width / 2, -p_height / 2, p_width, p_height);
          ctx.restore();
          break;
        case "clusterfireball":
          p_height = 150;
          p_width = 150; 
          let frame2 = fireballStates[Math.floor(now / 100) % fireballStates.length];
          ctx.save();
          ctx.translate(screenX, screenY);
          ctx.rotate(p.dir);
          ctx.drawImage(frame2, -p_width / 2, -p_height / 2, p_width, p_height);
          ctx.restore();
          break;
        default :
          ctx.beginPath();
          ctx.arc(screenX, screenY, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(0, 0, 255, 0.3)";
          ctx.fill();
          ctx.closePath();
          break;
      }
      //debug hitbox rendering
      
      // ctx.beginPath();
      // ctx.arc(screenX, screenY, p.radius, 0, Math.PI * 2);
      // ctx.fillStyle = "rgba(0, 0, 255, 0.5)";
      // ctx.fill();
      // ctx.closePath();
    }

    //draw obstacles
    for (const [id, p] of Object.entries(obstacles)) {
      const screenX = p.x;
      const screenY = p.y;
      /*
      ctx.beginPath();
      ctx.arc(screenX, screenY, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgb(160, 160, 160)";
      ctx.fill();
      ctx.closePath();
      */
      let size = p.radius * 2; 
      ctx.drawImage(treeObst, screenX - size / 2, screenY - size / 2, size, size);
    }
    
    ctx.restore();
    
    let playerArr = [];
    //draw players
    for (const [id, p] of Object.entries(players)) {
      
      playerArr.push([id,p]);
      const elapsed = now - p.lastUpdateTime;
      //console.log(elapsed);
      const t = Math.min(elapsed / serverTickRate, 1);

      p.renderX = lerp(p.last_x, p.x, t);
      p.renderY = lerp(p.last_y, p.y, t);

      let screenX = canvas.width / 2;
      let screenY = canvas.height / 2;
      if (players[playerId] != null) {
        if (id !== playerId) {
          screenX = p.renderX-players[playerId].renderX + canvas.width/2;
          screenY = p.renderY-players[playerId].renderY + canvas.height/2;
        }
      }
      let a = lerpAngle(p.last_dir, p.dir, t);
      let swingElapsed = 0;
      if(p.isHitting) {
        swingElapsed = Date.now() - p.timeFromLastHit;
        const swingProgress = Math.min(swingElapsed / 400, 1); // from 0 to 1

        const swingArc = Math.PI; // 180 degrees in radians
        const swingOffset = Math.sin(swingProgress * Math.PI) * (swingArc / 2); // smooth in & out

        a += (swingOffset*1.7);
      }
      // stick
      let armOffset = 21;
      let armAngle = Math.PI / 4;

      ctx.beginPath();
      ctx.lineWidth = 10;
      const offsetX = Math.cos(a) * 19;
      const offsetY = Math.sin(a) * 19;

      if (enhancedBlade.complete && p.basicEnhanced) {
        ctx.save();
        ctx.translate(screenX + offsetX, screenY + offsetY);
        ctx.rotate(a + Math.PI);
        ctx.drawImage(enhancedBlade, -50, -15, 100, 120); // draw centered and rotated
        ctx.restore();
      }
      else if (swordImage.complete) {
        ctx.save();
        ctx.translate(screenX + offsetX, screenY + offsetY);
        ctx.rotate(a + Math.PI);
        ctx.drawImage(swordImage, -50, -15, 100, 100); // draw centered and rotated
        ctx.restore();
      }
      
      ctx.stroke();
      ctx.closePath();

      ctx.lineWidth = 3;
      ctx.strokeStyle = "black"; 
      if (p.isFrenzy) {
        let fren = 45 + Math.sin(now / 150) * 5;
          ctx.beginPath();
          ctx.arc(screenX, screenY, fren, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 0, 0, 0.25)";
          ctx.fill();
          ctx.closePath();
      }
      if (p.isLightningSpeed) {
        let fren = 45 + Math.sin(now / 150) * 5;
          ctx.beginPath();
          ctx.arc(screenX, screenY, fren, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(252, 252, 28, 0.25)";
          ctx.fill();
          ctx.closePath();
      }
        
      let playerColor;
      switch (p.gameClass) {
        case "fire":
          playerColor = "rgb(209, 72, 33)"
          break;
        case "ice":
          playerColor = "rgb(165, 236, 250)"
          break;
        case "earth":
          playerColor = "rgb(71, 64, 56)"
          break
        case "blood":
          playerColor = "rgb(136, 8, 8)"
          break;
        case "lightning":
          playerColor = "rgb(252, 252, 28)"
          break;
      } 
      for (let i = -1; i <= 1; i += 2) {
        let angle = a + i * armAngle;
        let ax = screenX + Math.cos(angle) * armOffset;
        let ay = screenY + Math.sin(angle) * armOffset;
        ctx.beginPath();
        ctx.arc(ax, ay, 8, 0, Math.PI * 2);
        ctx.fillStyle = playerColor;
        ctx.fill();
        ctx.stroke();
        ctx.closePath();
      }
      //draw player
      ctx.beginPath();
      ctx.arc(screenX, screenY, 20, 0, Math.PI * 2);
        ctx.fillStyle = playerColor;
      /*
      let as = 500;
        ctx.fillStyle = "yellow";
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(a); 
        ctx.drawImage(armor, -as / 2, -as / 2, as, as);
        ctx.restore();
  */

      ctx.fill();
      ctx.closePath();
      ctx.lineWidth = 3;
        ctx.strokeStyle = "black"; 
      ctx.stroke();
      ctx.closePath();
      //console.log(p)
      if (players[id].isInvincible) {
        // as = 190 is roughly ok
        let as = 190
        ctx.save();
        ctx.translate(screenX, screenY);
        ctx.rotate(a + Math.PI/2); 
        ctx.drawImage(armor, -as / 2+5, -as / 2, as, as);
        ctx.restore();

      }

      if (p.name) {
        ctx.fillStyle = "white";
        ctx.font = "16px sans-serif";
        ctx.textAlign = "center";
        let name = p.name;
        if (name.length > 30) {
          name = p.name.substr(0, 30) + "\u2026";
        }
        ctx.fillText(name, screenX, screenY - 30);
      }
      const barWidth = 60;
      const barHeight = 6;
      const barYOffset = 28;

      p.renderHealth = p.renderHealth ?? p.health;
      p.renderMana = p.renderMana ?? p.mana;
      p.renderHealth = lerp(p.renderHealth, p.health, 0.1);
      p.renderMana = lerp(p.renderMana, p.mana, 0.1);
    
      ctx.beginPath();
      ctx.fillStyle = "black";
      ctx.roundRect(screenX - barWidth / 2, screenY + barYOffset, barWidth, barHeight, 3);
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = "#7CFC00";
      ctx.roundRect(screenX - barWidth / 2, screenY + barYOffset, barWidth * (p.renderHealth / 100), barHeight, 3);
      ctx.fill();

      if (id === playerId) {
        // draw skill cooldowns
        ctx.beginPath();
        ctx.fillStyle = "black";
        ctx.roundRect(screenX - barWidth / 2, screenY + barYOffset + 8, barWidth, barHeight, 3);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = "blue";
        ctx.roundRect(screenX - barWidth / 2, screenY + barYOffset + 8, barWidth * (p.renderMana / 100), barHeight, 3);
        ctx.fill();
      }

    }
    
    ctx.restore();
    
    if (players[playerId] != null) {
      let p = players[playerId];
      ctx.beginPath();
        
        p.renderSkill1cd = p.renderSkill1cd ?? p.skill1cd;
        p.renderSkill2cd = p.renderSkill2cd ?? p.skill2cd;
        p.renderSkill3cd = p.renderSkill3cd ?? p.skill3cd;

        p.renderSkill1cd = lerp(p.renderSkill1cd, p.skill1cd, 0.2);
        p.renderSkill2cd = lerp(p.renderSkill2cd, p.skill2cd, 0.2);
        p.renderSkill3cd = lerp(p.renderSkill3cd, p.skill3cd, 0.2);

        const skillBarWidth = 80;
        const skillBarHeight = 10;
        const skillBarSpacing = 30;
        const totalWidth = skillBarWidth * 3 + skillBarSpacing * 2;
        const startX = canvas.width / 2 - totalWidth / 2;
        const y = canvas.height - 30;
      
        //letter guides
        ctx.fillStyle = "white";
        ctx.font = "16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Q", startX+skillBarWidth/2, y-10);
        ctx.fillText("E", startX+3*skillBarWidth/2+skillBarSpacing, y-10);
        ctx.fillText("F", startX+5*skillBarWidth/2+2*skillBarSpacing, y-10);

        const drawBar = (progress, x) => {
          ctx.beginPath();
          ctx.fillStyle = "black";
          ctx.roundRect(x, y, skillBarWidth, skillBarHeight, 4);
          ctx.fill();

          ctx.beginPath();
          ctx.fillStyle = "rgba(0, 200, 255, 0.8)";
          ctx.roundRect(x, y, skillBarWidth * (1 - progress), skillBarHeight, 4);
          ctx.fill();
        };

        drawBar(p.renderSkill1cd, startX);
        drawBar(p.renderSkill2cd, startX + skillBarWidth + skillBarSpacing);
        drawBar(p.renderSkill3cd, startX + 2 * (skillBarWidth + skillBarSpacing));

    }
    
    //draw minimap background
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.fillRect(10, canvas.height-310, 300, 300);
    
    //draw leaderboard
    ctx.fillRect(canvas.width-210, 10, 200, 300);
    playerArr.sort(function(a,b){return b[1].killcount-a[1].killcount});
    for (let i = 0; i < playerArr.length; i++) {
        //write on leaderboard
        if (i < 10) {
          ctx.fillStyle = "white";
          ctx.font = "14px sans-serif";
          ctx.textAlign = "left";
          let name = playerArr[i][1].name;
          if (name.length > 15) {
            name = playerArr[i][1].name.substr(0, 15) + "\u2026";
          }
          ctx.fillText(i+1 + ". " + name, canvas.width-200, 30+i*30);
          ctx.textAlign = "right";
          ctx.fillText(playerArr[i][1].killcount, canvas.width-20, 30+i*30)
        }
        //draw on minimap
        ctx.fillStyle = playerArr[i][0] == playerId ? "blue" : "red";
        ctx.fillRect(10+295*playerArr[i][1].renderX/4000, canvas.height-310+295*playerArr[i][1].renderY/4000, 5, 5);
    }
    



    //send movement updates
    if (now - lastMoveSendTime >= sendInterval) {
      if (playerId) {
        const movePacket = JSON.stringify({ type: "move", x: x_vel, y: y_vel, dir: direction });
        socket.send(movePacket);

        lastMoveSendTime = now;
      }
    }


    prev = now;
    requestAnimationFrame(gameLoop);
  }