function reinitTipUp(tipUp){
    tipUp.isTripped = false;
    tipUp.flagAngle = 3.14
    tipUp.fishOn = null;
    tipUp.lineLength = 3;

    if(tipUp.interactionCircle != null){
        scene.remove(tipUp.interactionCircle);
        tipUp.interactionCircle = null;
    }
    
    initTipUpBites(tipUp);
}