class Perch extends BaseFish {
  // private configs
  static #baseRunSpeed = .5;
  static #baseNibbleSpeed = .2;
  static #baseShakeSpeed = .4;
  constructor() {
    super();
    this.lengthIn = this.generateLength();
    this.weightOz = Math.floor(((Math.random()/2)-0.25)*this.lengthIn*.8 + this.lengthIn*.8);
    this.name = "Yellow Perch";
    this.populateSwimmingPattern();
  }

  generateLength(){
    let numRands = 9;
    let average = 7;
    let range = 4;
    let sumRand = 0;
    for(let i = 0; i < numRands; i++){
      sumRand += Math.random();
    }
    sumRand = sumRand/numRands;
    return Math.floor(average + sumRand*range - range/2);
  }

  populateSwimmingPattern(){
    // nibbles(cant catch), runs(catch), tries to spit out(catch), spit out(cant catch)
    let nibbleSpeed = Perch.#baseNibbleSpeed*(Math.random()*.2 - .1) + Perch.#baseNibbleSpeed
    let nibbles = 5+Math.random()*10;
    this.swimmingPattern = [
      new SwimSection(nibbleSpeed, .1, 0, this.lastSwimCall)
    ]
    for(let i = 1; i < nibbles; i++){
      this.swimmingPattern.push(new SwimSection(0, .5 + Math.random(), 0))
      this.swimmingPattern.push(new SwimSection(nibbleSpeed, .05, 0))
    }
    
    let runSpeed = Perch.#baseRunSpeed*(Math.random()*.2 - .1) + Perch.#baseRunSpeed;
    let runLength = 4 + Math.random()*6;
    this.swimmingPattern.push(new SwimSection(runSpeed, runLength, 1));

    let initialWait = 5 + Math.random()*4;
    this.swimmingPattern.push(new SwimSection(0, initialWait, 1));

    let shakeSpeed = Perch.#baseShakeSpeed*(1 - Math.random()*.2 + .1);
    let shakes = Math.round(5 + Math.random()*10);
    this.swimmingPattern.push(new SwimSection(shakeSpeed, .1, 1))
    for(let i = 1; i < shakes; i++){
      this.swimmingPattern.push(new SwimSection(0, .5 + Math.random(), 1))
      this.swimmingPattern.push(new SwimSection(shakeSpeed, .1, 1))
    }
  }

  handleFailedHookSet(){
    // if it was nibbling give it a 50 50 of running away, if it spit it out, keep it empty(you can't fail otherwise).
    if(Math.random() < 0.5){
      this.swimmingPattern = [];
    }else{
      // Add wait .
      this.swimmingPattern.unshift(new SwimSection(0, 2, 0))
    }
  }

  handleSuccessfulHookSet(){
    //just kind of give up
    this.swimmingPattern = [
      new SwimSection(Perch.#baseRunSpeed/2, 20, 1, this.lastSwimCall),
    ];
    //ease up
  }

  handleEndOfSections(){
    if(this.isHooked){
      let currentSwimCall = Date.now();
      let msElapsed = currentSwimCall - this.lastSwimCall;
      this.lastSwimCall = currentSwimCall;
      return msElapsed*fishSpeedScale*Perch.#baseRunSpeed/2;
    }else{
      this.hasBait = false;
      return 0;
    }
  }
}