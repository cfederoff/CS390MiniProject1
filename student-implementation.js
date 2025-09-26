/**
 * WORDLE CLONE - STUDENT IMPLEMENTATION
 * 
 * Complete the functions below to create a working Wordle game.
 * Each function has specific requirements and point values.
 * 
 * GRADING BREAKDOWN:
 * - Core Game Functions (60 points): initializeGame, handleKeyPress, submitGuess, checkLetter, updateGameState
 * - Advanced Features (30 points): updateKeyboardColors, processRowReveal, showEndGameModal, validateInput
 */

// ========================================
// CORE GAME FUNCTIONS (60 POINTS TOTAL)
// ========================================

/**
 * Initialize a new game
 * POINTS: 10
 * 
 * TODO: Complete this function to:
 * - Reset all game state variables
 * - Get a random word from the word list
 * - Clear the game board
 * - Hide any messages or modals
 */
function initializeGame() {
    currentGuess = '';
    currentRow = 0;
    gameOver = false;
    gameWon = false;
    currentWord = WordleWords.getRandomWord();
    resetBoard();
    hideModal();
}

/**
 * Handle keyboard input
 * POINTS: 15
 * 
 * TODO: Complete this function to:
 * - Process letter keys (A-Z)
 * - Handle ENTER key for word submission
 * - Handle BACKSPACE for letter deletion
 * - Update the display when letters are added/removed
 */
function handleKeyPress(key) {
    if (!validateInput(key,getCurrentGuess())){
       return;
    }
    if (/^[A-Z]$/.test(key)){
        if(currentGuess.length < WORD_LENGTH){
            updateTileDisplay(getTile(currentRow,currentGuess.length),key);
            currentGuess+=key;
        }
    }
    if (key === "ENTER"){
        submitGuess();
    }
    if (key === "BACKSPACE" && currentGuess.length > 0){
        currentGuess = currentGuess.substring(0,currentGuess.length-1);
        updateTileDisplay(getTile(currentRow,currentGuess.length),'');
    }
}

/**
 * Submit and process a complete guess
 * POINTS: 20
 * 
 * TODO: Complete this function to:
 * - Validate the guess is a real word
 * - Check each letter against the target word
 * - Update tile colors and keyboard
 * - Handle win/lose conditions
 */
function submitGuess() {
    isGuessComplete();
    if (!isGuessComplete()){
        showMessage("Guess is too short");
        shakeRow();
        return;
    }
    if (!WordleWords.isValidWord(currentGuess)){
        showMessage("Guess is not a real word");
        return;
    }
    const resultArray = []
    for (let i = 0; i < 5; i++){
        resultArray.push(checkLetter(currentGuess, i, getTargetWord()));
    }
    for (let i = 0; i < 5; i++){
        setTileState(getTile(currentRow,i),resultArray[i]);
    }
    updateKeyboardColors(currentGuess,resultArray);
    processRowReveal(currentRow,resultArray);
    if (currentGuess === currentWord){
        updateGameState(true);
    }
    else if (currentRow >= MAX_GUESSES-1){
        updateGameState(false);
    }
    else {
        currentRow++;
        currentGuess = "";
    }
}

/**
 * Check a single letter against the target word
 * POINTS: 10
 * 
 * TODO: Complete this function to:
 * - Return 'correct' if letter matches position exactly
 * - Return 'present' if letter exists but wrong position
 * - Return 'absent' if letter doesn't exist in target
 * - Handle duplicate letters correctly (this is the tricky part!)
 */
function checkLetter(guessWord, position, targetWord) {
    guessWord = guessWord.toUpperCase();
    if (targetWord[position] === guessWord[position]) {
        return 'correct'
    }
    if (targetWord.indexOf(guessWord[position]) !== -1){
        let guessLetterCount = 0;
        let targetLetterCount = 0;
        for (let i = 0; i < 5; i++){
            if (targetWord[i] === guessWord[position]){
                targetLetterCount++;
            }
        }
        for (let i = 0; i <= position; i++){
            if (guessWord[i] === guessWord[position]){
                guessLetterCount++
            }
        }
        if (targetLetterCount < guessLetterCount){
            return 'absent';
        }
        else {
            return 'present'
        }
    }
    return 'absent';
}

/**
 * Update game state after a guess
 * POINTS: 5
 * 
 * TODO: Complete this function to:
 * - Check if player won (guess matches target)
 * - Check if player lost (used all attempts)
 * - Show appropriate end game modal
 */
function updateGameState(isCorrect) {
    if (isCorrect){
        gameWon = true;
        gameOver = true;
        showEndGameModal(true,getTargetWord());
    }
    else {
        gameWon = false
        gameOver = true
        showEndGameModal(false,getTargetWord());
    }

}

// ========================================
// ADVANCED FEATURES (30 POINTS TOTAL)
// ========================================

/**
 * Update keyboard key colors based on guessed letters
 * POINTS: 10
 * 
 * TODO: Complete this function to:
 * - Update each key with appropriate color
 * - Maintain color priority (green > yellow > gray)
 * - Don't downgrade key colors
 */
function updateKeyboardColors(guess, results) {
    for (let i = 0; i < 5; i++){
        updateKeyboardKey(guess[i],results[i]);
    }
}

/**
 * Process row reveal (simplified - no animations needed)
 * POINTS: 5 (reduced from 15 since animations removed)
 * 
 * TODO: Complete this function to:
 * - Check if all letters were correct
 * - Trigger celebration if player won this round
 */
function processRowReveal(rowIndex, results) {
    if (results.every(str => str ==="correct")){
        celebrateRow(currentRow);
    }
}

/**
 * Show end game modal with results
 * POINTS: 10
 * 
 * TODO: Complete this function to:
 * - Display appropriate win/lose message
 * - Show the target word
 * - Update game statistics
 */
function showEndGameModal(won, targetWord) {
    updateStats(won)
    showModal(won,targetWord,currentRow+1);
}

/**
 * Validate user input before processing
 * POINTS: 5
 * 
 * TODO: Complete this function to:
 * - Check if game is over
 * - Validate letter keys (only if guess not full)
 * - Validate ENTER key (only if guess complete)
 * - Validate BACKSPACE key (only if letters to remove)
 */
function validateInput(key, currentGuess) {
    if (gameOver){
        return false;
    }
    if (/^[A-Z]$/.test(key)){
        if (currentGuess === WORD_LENGTH){
            return false;
        }
        else {
            return true;
        }
    }
    if (key === "ENTER"){
        if (currentGuess.length !== WORD_LENGTH){
            return false;
        }
        else {
            return true;
        }
    }
    if (key === "BACKSPACE"){
        if (currentGuess.length === 0){
            return false;
        }
        else {
            return true;
        }
    }
    return false;
}

// ========================================
// DEBUGGING HELPERS (REMOVE BEFORE SUBMISSION)
// ========================================

// Uncomment these lines for debugging help:
// console.log('Current word:', currentWord);
// console.log('Current guess:', currentGuess);
// console.log('Current row:', currentRow);
