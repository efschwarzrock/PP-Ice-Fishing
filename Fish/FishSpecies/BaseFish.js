class BaseFish {
  constructor() {
    this.lengthIn = 0;
    this.weightOz = 0;
    this.name = 0;
    this.isHooked = false;
    this.hasBait = true;
    this.lastSwimCall = Date.now();
    this.swimmingPattern = [];
  }

  trySetHook(){
    if(this.isHooked){
        return true;
    }
    if(this.swimmingPattern.length != 0 && Math.random() < this.swimmingPattern[0].hookSetChance ){
        this.isHooked = true;
        this.handleSuccessfulHookSet();
        return true;
    }
    this.isHooked = false;
    this.handleFailedHookSet();
    return true;
  }

  getObservedWeight(){
    if(this.isHooked || this.hasBait){
      return this.weightOz;
    }
    // the fish is off the bait so no weight on line
    return 0;
  }

  // only swim if it is not the tipUpReelingIn fish.
  swimFree(){
    if(tipUpReelingIn != null && this == tipUpReelingIn.fishOn){
      return 0;
    }else{
      return this.swim();
    }
  }

  // Logic on how it swims away.
  swim(){
    if(this.swimmingPattern.length == 0){
      return this.handleEndOfSections();
    }
    let currentSection = this.swimmingPattern[0];
    let currentSwimCall = Date.now();

    if(currentSection.isDone(currentSwimCall)){
      let msLeftInSection = currentSection.durationMs+currentSection.startTimeMs - this.lastSwimCall;
      let sectionMovement = currentSection.speed*fishSpeedScale*msLeftInSection;

      // Process the first element(delete and update lastSwimCall, and initialize new 1st element) and recurse.
      this.swimmingPattern.shift();
      this.lastSwimCall = currentSection.durationMs+currentSection.startTimeMs;
      if(this.swimmingPattern.length == 0){
        return sectionMovement + this.handleEndOfSections();
      }
      this.swimmingPattern[0].startTimeMs = this.lastSwimCall;

      return sectionMovement + this.swim();
    }

    // only need the speed of the current section.
    let msElapsed = currentSwimCall - this.lastSwimCall;
    this.lastSwimCall = currentSwimCall;
    return this.swimmingPattern[0].speed*msElapsed*fishSpeedScale;
  }

  // Override Methods

  handleEndOfSections(){
    this.hasBait = false;
    this.isHooked = false;
    return 0;
  }

  handleFailedHookSet(){

  }

  handleSuccessfulHookSet(){

  }
}

class SwimSection{
  constructor(speed, durationS, hookSetChance, startTimeMs = 0){
    this.speed = speed;
    this.durationMs = durationS*1000;
    this.hookSetChance = hookSetChance;
    this.startTimeMs = startTimeMs;
  }

  isDone(timeMs){
    return this.durationMs+this.startTimeMs < timeMs;
  }
}