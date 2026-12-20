// configs
let holeSize = 2.5*widthScale, scoopSize = holeSize*.4, handleWidth = scoopSize/10;
let iceShardSize = widthScale/5.5, iceShardRetries = 25, depthToGet = .1;
let iceShardOverlap = .5, totalIceShards = 500, baseDepthSpeed = .006, maxDepthSpeed = .018;
let minIceShards = 5;
let holeColor = '#20555d', iceShardColor = '#9ceef3';
let scoopHoleSize = widthScale/12;

// data
let scoopState = "over", oldScoopState = "over", scoopPos;
let iceShardCount = totalIceShards, holeIceShards = [], scoopIceShards = [], removedIceShards = [];
let scoopLayer;

function initScooping(){
    scoopState = "over";
    oldScoopState = "over";
    iceShardCount = totalIceShards;
    holeIceShards = [];
    scoopIceShards = [];
    removedIceShards = [];
    scoopLayer = createGraphics(window.innerWidth, window.innerHeight);

    stopMouseControls();
    populateIceShards(0);
}

function drawScooping(){
    fill(holeColor);
    rectMode(CORNER);
    noStroke();
    rect(0, 0, window.innerWidth, window.innerHeight);

    fill('#0c1e21');
    circle( window.innerWidth/2, window.innerHeight/2, holeSize);

    drawRemovedIceShards();
    if(scoopState != "under"){
        drawHoleIceShards(false);
    }else{
        drawHoleIceShards(false);
    }
    drawScoop();
    if(scoopState == "under"){
        drawHoleIceShards(true);
    }
    drawScoopIceShards();

    handleScoopUserInput();
    handleIceShardLogic();
}

function drawScoop(){
    scoopLayer.clear();
    scoopLayer.noStroke();
    scoopPos = {x: mouseX, y: mouseY};
    switch(scoopState){
        case "over":
            scoopLayer.fill('#7b7b7b');
            scoopLayer.rect( scoopPos.x-handleWidth/2, scoopPos.y+(scoopSize/2)-handleWidth, handleWidth, handleWidth*25);
            scoopLayer.fill('#940000');
            scoopLayer.arc( scoopPos.x-handleWidth/2, scoopPos.y, scoopSize/2, scoopSize, Math.PI*3/2, Math.PI/2);
            break;
        case "under":
            let mouseDist = distance(mouseX, mouseY, window.innerWidth/2, window.innerHeight/2);
            if(mouseDist > (holeSize-scoopSize)/2){
                scoopPos.x = (mouseX-window.innerWidth/2)*((holeSize-scoopSize)/2)/mouseDist + window.innerWidth/2;
                scoopPos.y = (mouseY-window.innerHeight/2)*((holeSize-scoopSize)/2)/mouseDist + window.innerHeight/2;
            }
            scoopLayer.fill('#7b7b7b');
            scoopLayer.rect( scoopPos.x-handleWidth/2, scoopPos.y+(scoopSize/2)-handleWidth, handleWidth, handleWidth*25);
            scoopLayer.fill('#caa4a4');
            scoopLayer.ellipse( scoopPos.x, scoopPos.y, scoopSize, scoopSize);
            drawHoles();
            break;
        case "full":
            scoopLayer.fill('#7b7b7b');
            scoopLayer.rect( scoopPos.x-handleWidth/2, scoopPos.y+(scoopSize/2)-handleWidth, handleWidth, handleWidth*25);
            scoopLayer.fill('#940000');
            scoopLayer.ellipse( scoopPos.x, scoopPos.y, scoopSize, scoopSize);
            drawHoles();
            break;
    }
    image(scoopLayer, 0, 0);
}

function drawHoles(){
    scoopLayer.erase();
    scoopLayer.fill('#000000')
    // center hole
    scoopLayer.circle( scoopPos.x, scoopPos.y, scoopHoleSize);
    // inner ring of 5 holes
    let offsetInnerY = scoopSize/6;
    drawRing(scoopPos.x, scoopPos.y, 0, offsetInnerY, 2*Math.PI/6, 6);
    // outer ring of 10
    let offsetOuterY = 2*offsetInnerY;
    drawRing(scoopPos.x, scoopPos.y, 0, offsetOuterY, 2*Math.PI/12, 12);
    scoopLayer.noErase();
}

function drawRing(cx, cy, ox, oy, step, numHoles){
    let i = 0;
    while(i < numHoles){
        let point = rotatePoint(ox, oy, Math.sin(step*i), Math.cos(step*i));
        scoopLayer.circle( cx + point.x, cy + point.y, scoopHoleSize);
        i++;
    }
}

function handleScoopUserInput(){
    if(keysPressed.includes('KeyO')){
        gameState = "main";
        holesBeingSetup = [];
    }
    oldScoopState = scoopState;
    switch(scoopState){
        case "over":
            if(isMouseDown){
                let mouseDist = distance(scoopPos.x, scoopPos.y, window.innerWidth/2, window.innerHeight/2);
                if(mouseDist < holeSize/2){
                    scoopState = "under";
                }
            }
            break;
        case "under":
            if(!isMouseDown){
                scoopState = "full";
            }
            break;
        case "full":
            if(isMouseDown && distance(scoopPos.x, scoopPos.y, window.innerWidth/2, window.innerHeight/2) > (holeSize+scoopSize)/2){
                
                scoopState = "over";
            }
            break;
    }
}

function handleIceShardLogic(){
    if(oldScoopState == "under" && scoopState == "full"){
        // scoop up ice shards
        let shardIndex = 0;
        let newHoleIceShards = [];
        while(shardIndex < holeIceShards.length){
            if(distance(scoopPos.x, scoopPos.y, holeIceShards[shardIndex].x, holeIceShards[shardIndex].y) < scoopSize/2
                && holeIceShards[shardIndex].depth < depthToGet){
                scoopIceShards.push({x: holeIceShards[shardIndex].x - scoopPos.x, y: holeIceShards[shardIndex].y - scoopPos.y, depth: 0});
            }else{
                newHoleIceShards.push(holeIceShards[shardIndex]);
            }
            shardIndex++;
        }
        holeIceShards = newHoleIceShards;
        if(scoopIceShards.length == 0){
            scoopState = "over";
        }
        // scooping disturbs the existing ice shards so randomize depths
        disruptIceShards();
    }
    if(oldScoopState == "full" && scoopState == "over"){
        // lay down ice shards
        let shardIndex = 0;
        while(shardIndex < scoopIceShards.length){
            removedIceShards.push({x: scoopIceShards[shardIndex].x + scoopPos.x, y: scoopIceShards[shardIndex].y + scoopPos.y, depth:0});
            shardIndex++;
        }
        scoopIceShards = [];
    }
    holeIceShards.forEach((iceShard) => {if(iceShard.depth > 0) {iceShard.depth -= getIceShardDepthSpeed()}});
    if(removedIceShards.length >= totalIceShards - minIceShards){
        gameState = "setUpTipUp";
        holesBeingSetup[0].isScooped = true;
    }
}

function disruptIceShards(){
    holeIceShards.forEach(iceShard => { iceShard.depth += Math.min(Math.random()*.4, 1) });
    populateIceShards(1);
}

function getIceShardDepthSpeed(){
    return Math.max(maxDepthSpeed*iceShardCount/totalIceShards, baseDepthSpeed);
}

function populateIceShards(depth){
    let retries = 0;
    while(retries < iceShardRetries && iceShardCount > 0){
        let iceShard = generateIceShard(depth);
        let intersectsOtherShard = false;
        let shardIndex = 0;
        while(!intersectsOtherShard && shardIndex < holeIceShards.length){
            let shardDistance = distance(iceShard.x, iceShard.y, holeIceShards[shardIndex].x, holeIceShards[shardIndex].y);
            intersectsOtherShard = shardDistance < iceShardSize*(1-iceShardOverlap);
            shardIndex++;
        }
        if(intersectsOtherShard){
            retries++;
        }else{
            holeIceShards.push(iceShard);
            iceShardCount--;
            retries = 0;
        }
    }
}

function generateIceShard(depth){
    let iceShard = null;
    while(iceShard == null){
        let x = Math.random()*holeSize + window.innerWidth/2 - holeSize/2;
        let y = Math.random()*holeSize + window.innerHeight/2 - holeSize/2;
        let mouseDist = distance(x, y, window.innerWidth/2, window.innerHeight/2);
        if(mouseDist < (holeSize-iceShardSize)/2){
            iceShard = {x: x, y: y, depth: depth};
        }
    }
    return iceShard;
}

function drawHoleIceShards(isScoopUnder){
    // sort by depth.
    holeIceShards.sort((sa, sb) => sb.depth-sa.depth);

    holeIceShards.forEach(iceShard => drawIceShard(iceShard, isScoopUnder));
}

function drawRemovedIceShards(){
    removedIceShards.forEach(drawIceShard);
}

function drawScoopIceShards(){
    scoopIceShards.forEach(drawScoopIceShard);
}

function drawIceShard(iceShard, isScoopUnder = false){
    if(iceShard.depth > depthToGet && isScoopUnder){
        return;
    }
    let randRot = 2*Math.PI*(iceShard.x*100000%100)/100;// random rotation
    let randWidth = (iceShard.y*100000%100)/100;// random width
    randWidth = randWidth/2 +.5
    let randHeight = (iceShard.y*10000000%100)/100;// random width
    randWidth = randWidth*.8 +.2
    let sin = Math.sin(randRot);
    let cos = Math.cos(randRot);
    fill(scaleColors(holeColor, iceShardColor, iceShard.depth));

    let rightRelPoint = {x: iceShardSize*randWidth/2, y: 0};
    rightRelPoint = rotatePoint(rightRelPoint.x, rightRelPoint.y, sin, cos);
    let topRelPoint = {x: -iceShardSize*randWidth/2, y: -iceShardSize*randHeight/2};
    topRelPoint = rotatePoint(topRelPoint.x, topRelPoint.y, sin, cos);
    let botomRelPoint = {x: -iceShardSize*randWidth/2, y: iceShardSize/2};
    botomRelPoint = rotatePoint(botomRelPoint.x, botomRelPoint.y, sin, cos);

    triangle(rightRelPoint.x + iceShard.x, rightRelPoint.y + iceShard.y, 
        topRelPoint.x + iceShard.x, topRelPoint.y + iceShard.y, 
        botomRelPoint.x + iceShard.x, botomRelPoint.y + iceShard.y)
}

function drawScoopIceShard(iceShard){
    let newIceShard = {x: iceShard.x, y: iceShard.y, depth: 0};
    newIceShard.x += scoopPos.x;
    newIceShard.y += scoopPos.y;
    drawIceShard(newIceShard);
}