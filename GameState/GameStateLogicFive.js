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
    }
}