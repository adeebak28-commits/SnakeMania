let inputDir={
    x:0,
    y:0
};
let directionQueue = [];
let audioUnlocked = false;
let isGameStarted = false;
let isPaused = true;
let isMuted = false;
const foodSound=new Audio('./music/food.mp3');
const gameOverSound=new Audio('./music/gameover.mp3');
const moveSound=new Audio('./music/move.mp3');
const musicSound=new Audio ('./music/music.mp3');
const muteBtn = document.getElementById("muteBtn");
const startPauseBtn = document.getElementById("startPauseBtn");
const restartBtn = document.getElementById("restartBtn");
let speed=5;
let score=0;
let lastPaintTime=0;
let snakeArr=[
    {x:7,y:10}
];
food={
    x:12,
    y:10
};

//game functions
function main(currTime)
{
    window.requestAnimationFrame(main); //game loop achieved
    // always draw board so snake head and food stay visible
    gameEngineDrawOnly();
    // stop movement if game not started or paused
    if (!isGameStarted || isPaused) 
        return;
    if((currTime-lastPaintTime)/1000<1/speed)
        return;
    else
    {
        lastPaintTime=currTime;
        gameEngine();
    }
}
function isOpposite(dir1, dir2) 
{
    return dir1.x === -dir2.x && dir1.y === -dir2.y;
}
function getDirectionFromKey(key) 
{
    switch (key) 
    {
        case "ArrowUp": return {x: 0, y: -1};
        case "ArrowDown": return {x: 0, y: 1};
        case "ArrowLeft": return {x: -1, y: 0};
        case "ArrowRight": return {x: 1, y: 0};
        default: return null;
    }
}
function updateAllVolumes() 
{
    const volume = isMuted ? 0 : 1;
    foodSound.volume = volume;
    gameOverSound.volume = volume;
    moveSound.volume = volume;
    musicSound.volume = volume;
}
function resetGame() 
{
    inputDir = {x:0, y:0};
    directionQueue = [];
    snakeArr = [{x:7, y:10}];
    food = generateFood();
    score = 0;
    scoreBox.innerHTML = "Score : " + score;
    isGameStarted = false;
    isPaused = true;
    startPauseBtn.innerText = "Start";
}
function startGame(defaultDir = {x:1, y:0})  //x:1 bcoz we wanted snake to move to right in the beginning by default
{
    if(!audioUnlocked) 
    {
        audioUnlocked = true;
        musicSound.loop = true;       //game music (only background music) loop has started
        musicSound.play().catch(err => 
        {
            console.log("Music play blocked:", err);
        });
    }
    if(!isGameStarted) 
    {
        inputDir = defaultDir;
        directionQueue = [];
        isGameStarted = true;
    }
    isPaused = false;
    startPauseBtn.innerText = "Pause";
}
function pauseGame() {
    isPaused = true;
    startPauseBtn.innerText = "Resume";
}
function hasCollide(snake)  
{
    for(let i=1;i<snake.length;i++)   //self-collision
    {
        if(snake[i].x===snake[0].x && snake[i].y===snake[0].y)
            return true;
    }
    if(snake[0].x>18 || snake[0].x<1 || snake[0].y>18 || snake[0].y<1)    //wall collision
            return true;
    return false;  // no collision
}
function generateFood() 
{
    let newFood;
    let onSnake;
    do{
        newFood = {
            x: Math.floor(Math.random()*18) + 1,
            y: Math.floor(Math.random()*18) + 1
        };
        onSnake = snakeArr.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    } while (onSnake);
    return newFood;
}
function gameEngineDrawOnly()
{
    board.innerHTML = "";
    snakeArr.forEach((el, index) => 
    {
        let snakeElement = document.createElement('div');
        snakeElement.style.gridRowStart = el.y;     // fills a particular cell of a grid
        snakeElement.style.gridColumnStart = el.x;
        if (index === 0)
            snakeElement.classList.add('head');    // just to add different css to head and snake body
        else
            snakeElement.classList.add('snake');
        board.appendChild(snakeElement);
    });
    let foodElement = document.createElement('div');
    foodElement.style.gridRowStart = food.y;
    foodElement.style.gridColumnStart = food.x;
    foodElement.classList.add('food');
    board.appendChild(foodElement);
}
function gameEngine()
{
    if (directionQueue.length > 0) 
        inputDir = directionQueue.shift();
    //First check if collision happened
    if(hasCollide(snakeArr))
    {
        if (audioUnlocked) 
        {
            gameOverSound.currentTime = 0;
            gameOverSound.play().catch(err => console.log("Game over sound blocked:", err));
        }
        inputDir={x:0,y:0};
        scoreBox.innerHTML="Score : "+score;
        alert("Game Over!");
        resetGame();
        gameEngineDrawOnly();
        return;
    }
    //if food hwas eaten,increase score and regenerate the food
    if(snakeArr[0].y===food.y && snakeArr[0].x===food.x)
    {
        if (audioUnlocked) 
        {
            foodSound.currentTime = 0;
            foodSound.play().catch(err => console.log("Food sound blocked:", err));
        }
        score++;
        if(score>hiscoreval)
        {
            hiscoreval=score
            localStorage.setItem("hiscore",JSON.stringify(hiscoreval));
            hiscoreBox.innerHTML="High score : "+hiscoreval;
        }
        scoreBox.innerHTML="Score : "+score;
        snakeArr.unshift({x:snakeArr[0].x + inputDir.x, y:snakeArr[0].y + inputDir.y});
        food = generateFood();
    }
    //Move the snake
    for(let i=snakeArr.length-2;i>=0;i--)
    {
        snakeArr[i+1]={...snakeArr[i]};
    }
    snakeArr[0].x+=inputDir.x; //move head
    snakeArr[0].y+=inputDir.y; //move head
    gameEngineDrawOnly();
}

let hiscore=localStorage.getItem("hiscore");
if(hiscore==null)
{
    hiscoreval=0;
    localStorage.setItem("hiscore",JSON.stringify(hiscoreval));
}
else
{
    hiscoreval=JSON.parse(hiscore);
    hiscoreBox.innerHTML="High score : "+hiscore;
}

updateAllVolumes();
food = generateFood();
gameEngineDrawOnly();
window.requestAnimationFrame(main);
muteBtn.addEventListener("click", () => 
{
    isMuted = !isMuted;
    updateAllVolumes();
    muteBtn.innerText = isMuted ? "Unmute" : "Mute";
});
startPauseBtn.addEventListener("click", () => 
{
    if (!isGameStarted) 
        startGame({x:1, y:0});
    else if (isPaused) 
    {
        isPaused = false;
        startPauseBtn.innerText = "Pause";
    } 
    else 
        pauseGame();
});
restartBtn.addEventListener("click", () => {
    resetGame();
});

//Event listener for Space key
window.addEventListener("keydown", (e) =>
{
    if (e.code==="Space")
    {
        e.preventDefault();
        if (!isGameStarted) 
            startGame({x:1, y:0});
        else if (isPaused) 
        {
            isPaused=false;
            startPauseBtn.innerText="Pause";
        } 
        else
            pauseGame();
    }
});

//Event listener for Arrow keys 
window.addEventListener('keydown', e => 
{
    const arrowKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];   // filters only arrow key
    if (!arrowKeys.includes(e.key)) 
        return;
    const keyToDir = {          
        ArrowUp: {x:0, y:-1},
        ArrowDown: {x:0, y:1},
        ArrowLeft: {x:-1, y:0},
        ArrowRight: {x:1, y:0}
    };
    const newDir = keyToDir[e.key];
    if (!isGameStarted) 
    {
        startGame(newDir);
        if (audioUnlocked) 
        {
            moveSound.currentTime = 0;
            moveSound.play().catch(err => 
            {
                console.log("Move sound blocked:", err);
            });
        }
        return;
    }
    if (isPaused) 
        return;

    const lastDir = directionQueue.length>0 ? directionQueue[directionQueue.length - 1] : inputDir;

    if (lastDir.x===newDir.x && lastDir.y===newDir.y)  //to ignore if same arrow key is pressed twice i.e ignore same direction input
        return;

    if (!(lastDir.x===0 && lastDir.y===0) && (lastDir.x === -newDir.x) && (lastDir.y === -newDir.y))  //to prevent reverse direction movement..prevents bumping of snake to it's own body
        return;
    
    if (directionQueue.length<2)     //to prevent too many rapid inputs which causes unpredictable movement
    {
        directionQueue.push(newDir);
        if (audioUnlocked) 
        {
            moveSound.currentTime = 0;
            moveSound.play().catch(err => 
            {
                console.log("Move sound blocked:", err);
            });
        }
    }
});