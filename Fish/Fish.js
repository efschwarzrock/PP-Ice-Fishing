//configs
let biteIntervalS = 5, biteChanceScale = .2, baseBiteChance = .0065;
let numHotSpots = 30, hotSpotStdDeviation = 2000, hotSpotScale = .033;

// Data
let hotSpots = [];

function initBites(){
    while(hotSpots.length < numHotSpots){
        let newSpot = {
            x: 1000*Math.random() - 500,
            z: 1000*Math.random() - 500
        };
        if(checkSpot(newSpot)){
            hotSpots.push(newSpot);
        }
    }
    // Add island spot(add 3 to make it twice as good)
    let radius = 30 + 20*Math.random();
    let angle = 2*Math.PI*Math.random();
    let x = 100 + radius*Math.cos(angle);
    let z = -150 + radius*Math.sin(angle);
    hotSpots.push({x: x, z: z});
    hotSpots.push({x: x, z: z});

    // Add penisula spot(add 6 to make it really as good)
    let pRadius = 100*Math.random();
    let pAngle = 2*Math.PI*Math.random();
    let pX = -270 + pRadius*Math.cos(pAngle);
    let pZ = 330 + pRadius*Math.sin(pAngle);
    hotSpots.push({x: pX, z: pZ});
    hotSpots.push({x: pX, z: pZ});
    hotSpots.push({x: pX, z: pZ});
}

function initTipUpBites(tipUp){
    let biteChance = getBiteChance(tipUp);
    let calcBiteIntervalS = biteIntervalS;

    // If bite chance is too high, cap it and adjust bit interval
    if(biteChance > .3){
        calcBiteIntervalS = .3*biteIntervalS/biteChance
        biteChance = .3
    }

    if(tipUp.biteIntervalId != null){
        // stop previous checks because the tipUp is being re-initalized with a new bite chance.
        clearInterval(tipUp.biteIntervalId);
    }
    
    // call tryBite every biteIntervalS seconds.
    let intervalId = setInterval(() => tryBite(tipUp, biteChance), calcBiteIntervalS * 1000);
    tipUp.biteIntervalId = intervalId;
}

function tryBite(tipUp, chance){
    if(!tipUp.isTripped){
        if(Math.random() < chance){
            tipUp.isTripped = true;
            tipUp.fishOn = getFish();
        }
    }
}

function getFish(){
    let fish = Math.random();
    if(fish < .45){
        return new Perch();
    }
    if(fish < .85){
        return new Trout();
    }
    return new Bass();
}

function checkSpot(spot){
    // Check x walls
    if(spot.x > 330 || spot.x < -420){
        return false;
    }
    // check z walls
    if(spot.z > 425 || spot.z < -405){
        return false;
    }
    // check angles
    if(
        checkLine(-420, -90, -100, -405, spot.x, spot.z, false) ||
        checkLine(260, -405, 330, -320, spot.x, spot.z, false) ||
        checkLine(330, 250, 211, 425, spot.x, spot.z, true)
    ){
        return false;
    }
    return true;
}

function checkLine(x1, z1, x2, z2, tx, tz, isAbove){
    let expectedZ = (tx-x1)*(z1-z2)/(x1-x2) + z1;
    if(isAbove){
        return tz > expectedZ
    }
    return tz < expectedZ
}

function getBiteChance(tipUp){
    let hotSpotChance = 0;
    hotSpots.forEach((hotSpot, i, hs) => {
        let lengthSqrd = (tipUp.x - hotSpot.x)**2 + (tipUp.z - hotSpot.z)**2;
        // Use bellcurve to add gradient of probabilities
        hotSpotChance += Math.E**(-1*lengthSqrd/hotSpotStdDeviation);
    });
    hotSpotChance = hotSpotChance*hotSpotScale;
    // scale the final "percent" by -1/(x+1) + 1, so it never goes above 1
    let finalPercent = (hotSpotChance+baseBiteChance)*biteChanceScale;
    return (-1/(finalPercent + 1)) + 1;
}