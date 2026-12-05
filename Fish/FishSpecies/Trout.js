class Trout extends BaseFish {
  // private configs
  static #baseRunSpeed = 1.2;
  static #baseChompSpeed = .2;
  static #baseShakeSpeed = .6;
  constructor() {
    super();
    this.lengthIn = this.generateLength();
    this.weightOz = Math.floor(((Math.random()/2)-0.1)*this.lengthIn*.8 + this.lengthIn*.8);
    this.name = "Rainbow Trout";
    this.populateSwimmingPattern();
    this.lengthIn = Math.round(this.lengthIn);
  }

  generateLength(){
    let numRands = 4;
    let average = 13;
    let range = 4;
    let sumRand = 0;
    for(let i = 0; i < numRands; i++){
      sumRand += Math.random();
    }
    sumRand = sumRand/numRands;
    return average + sumRand*range - range/2;
  }

  populateSwimmingPattern(){
    // runs(mostly cant catch), chomps(catch), tries to spit out(maybe catch), spit out(cant catch)    
    let lengthPercent = (this.lengthIn - 11)/4
    let runSpeed = Trout.#baseRunSpeed*(Math.random()*.05 - .025) 
    + Trout.#baseRunSpeed*(lengthPercent-.5)*0.2 
    + Trout.#baseRunSpeed;
    let runLength = 2 + Math.random()*6 + lengthPercent*15;
    this.swimmingPattern.push(new SwimSection(runSpeed, runLength, .2, this.lastSwimCall));

    let initialWait = 1 + Math.random()*3;
    this.swimmingPattern.push(new SwimSection(0, initialWait, .4));

    // Chomp
    let chompSpeed = Trout.#baseChompSpeed*(lengthPercent-.5)*0.4 
    + Trout.#baseChompSpeed;
    this.swimmingPattern.push(new SwimSection(chompSpeed, .3, 1));
    let chompWait = 3 + Math.random()*3;
    this.swimmingPattern.push(new SwimSection(0, chompWait, 1));

    let shakeSpeed = Trout.#baseShakeSpeed*(1 - Math.random()*.2 + .1);
    let shakes = Math.round(1 + Math.random()*2);
    this.swimmingPattern.push(new SwimSection(shakeSpeed, .1, .8))
    for(let i = 1; i < shakes; i++){
      this.swimmingPattern.push(new SwimSection(0, .5 + Math.random(), 1 - (i/shakes)))
      this.swimmingPattern.push(new SwimSection(shakeSpeed, .1, 1 - (i/shakes)))
    }
  }

  handleFailedHookSet(){
    this.swimmingPattern = [];
  }

  handleSuccessfulHookSet(){
    //just kind of give up
    this.swimmingPattern = [
      new SwimSection(Trout.#baseRunSpeed/3, 20, 1, this.lastSwimCall),
    ];
  }

  handleEndOfSections(){
    if(this.isHooked){
      let currentSwimCall = Date.now();
      let msElapsed = currentSwimCall - this.lastSwimCall;
      this.lastSwimCall = currentSwimCall;
      return msElapsed*fishSpeedScale*Trout.#baseRunSpeed/3;
    }else{
      this.hasBait = false;
      return 0;
    }
  }
}