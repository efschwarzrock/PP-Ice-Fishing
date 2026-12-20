function renderGameStateFive(){
    switch(gameState){
        case "main":
            drawMainInstructions();
            drawSettingsIcon(false);
            drawCrossHairs();
            break;
        case "walkForward":
            drawWalkForwardInstructions();
            //drawMainInstructions();
            drawWalkCircles();
            drawSettingsIcon(false);
            drawCrossHairs();
            break;
        case "drill":
            drawSettingsIcon(false);
            drawDrillingInstructions();
            break;
        case "settings":
            drawSettingsMenu();
            drawSettingsIcon(true);
            break;       
        case "reelIn":
            drawReelingIn();
            drawSettingsIcon(false);
            drawReelingInstructions();
            break;
        case "fishCaught":
            drawFishCaughtPlaque();
            break;
        case "hookMinnow":
            drawMinnowHooking();
            drawSettingsIcon(false);
            drawHookingInstructions();
            break;
        case "setUpTipUp":
            drawSettingsIcon(false);
            break;
        case "scooping":
            drawScooping();
            drawSettingsIcon(false);
            drawHookingInstructions();
            break;
    }
}

function handleChangeGameStateFive(){
    switch(oldGameState){
        case "fishCaught":
            finalizeFishCaughtPlaque();
            break;
    }
    switch(gameState){
        case "hookMinnow":
            initMinnowHooking();
            break;
        case "scooping":
            initScooping();
            break;
    }
}