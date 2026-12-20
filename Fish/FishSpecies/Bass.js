class Bass extends BaseFish {
  // private configs
  static #baseRunSpeed = 1;
  static #baseShakeSpeed = .9;
  constructor() {
    super();
    this.lengthIn = this.generateLength();
    this.weightOz = Math.floor(((Math.random())-0.5)*this.lengthIn + this.lengthIn);
    this.name = "Bass";
    this.populateSwimmingPattern();
  }

  generateLength(){
    let numRands = 5;
    let average = 14;
    let range = 16;
    let sumRand = 0;
    for(let i = 0; i < numRands; i++){
      sumRand += Math.random();
    }
    sumRand = sumRand/numRands;
    return Math.floor(average + sumRand*range - range/2);
  }

  populateSwimmingPattern(){
    let runSpeed = Bass.#baseRunSpeed*(Math.random()*.2 - .1) + Bass.#baseRunSpeed;
    let runLength = 8 + Math.random()*15;
    let initialWait = 2 + Math.random()*2;
    let shakeSpeed = this.weightOz/14*Bass.#baseShakeSpeed*(1 - Math.random()*.2 + .1);
    let shakes = Math.round(2 + Math.random()*8);
    this.swimmingPattern = [
      new SwimSection(runSpeed, runLength, 1, this.lastSwimCall),
      new SwimSection(0, initialWait, 1),
      new SwimSection(shakeSpeed, .1, .95)
    ]
    for(let i = 1; i < shakes; i++){
      this.swimmingPattern.push(new SwimSection(0, 1, 1-(i/shakes)))
      this.swimmingPattern.push(new SwimSection(shakeSpeed, .1, 1-(i/shakes)))
    }
  }

  handleFailedHookSet(){
    // the bass leaves because he was already trying to spit it out.
    this.swimmingPattern = [];
  }

  handleSuccessfulHookSet(){
    let runSpeed = Bass.#baseRunSpeed*(Math.random()*.2 - .1) + Bass.#baseRunSpeed;
    let runLength = Math.random()*this.weightOz/2;
    
    this.swimmingPattern = [
      //pull hard
      new SwimSection(runSpeed, runLength, 1, this.lastSwimCall),
      //ease up
      new SwimSection(runSpeed/4, 20, 1)
    ];
  }

  handleEndOfSections(){
    if(this.isHooked){
      let currentSwimCall = Date.now();
      let msElapsed = currentSwimCall - this.lastSwimCall;
      this.lastSwimCall = currentSwimCall;
      return msElapsed*fishSpeedScale*Bass.#baseRunSpeed/5
    }else{
      this.hasBait = false;
      return 0;
    }
  }
}