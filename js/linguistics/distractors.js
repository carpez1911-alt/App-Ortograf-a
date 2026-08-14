// distractors.js
window.DistractorEngine = (function() {
    function generate(correctWord, ruleId, count = 3) {
        let distractors = new Set();
        let word = correctWord;

        if (word.includes('b')) distractors.add(word.replace('b', 'v'));
        if (word.includes('v')) distractors.add(word.replace('v', 'b'));
        if (word.includes('g')) distractors.add(word.replace('g', 'j'));
        if (word.includes('j')) distractors.add(word.replace('j', 'g'));
        if (word.includes('c')) distractors.add(word.replace('c', 's')).add(word.replace('c', 'z'));
        if (word.includes('s')) distractors.add(word.replace('s', 'c')).add(word.replace('s', 'z'));
        if (word.includes('z')) distractors.add(word.replace('z', 's')).add(word.replace('z', 'c'));
        if (word.includes('ll')) distractors.add(word.replace('ll', 'y'));
        if (word.includes('y')) distractors.add(word.replace('y', 'll'));
        
        if (word.startsWith('h')) distractors.add(word.substring(1));
        else if (/^[aeiou]/.test(word)) distractors.add('h' + word);

        const vowels = {'a':'á', 'e':'é', 'i':'í', 'o':'ó', 'u':'ú'};
        const tildeVowels = {'á':'a', 'é':'e', 'í':'i', 'ó':'o', 'ú':'u'};
        
        for (let i = 0; i < word.length; i++) {
            let char = word[i].toLowerCase();
            if (tildeVowels[char]) {
                let dist = word.substring(0, i) + tildeVowels[char] + word.substring(i + 1);
                distractors.add(dist);
            }
        }
        
        if (!/[áéíóú]/.test(word)) {
            for (let i = word.length - 1; i >= 0; i--) {
                let char = word[i].toLowerCase();
                if (vowels[char]) {
                    let dist = word.substring(0, i) + vowels[char] + word.substring(i + 1);
                    distractors.add(dist);
                    break; 
                }
            }
        }

        distractors.delete(correctWord);
        let result = Array.from(distractors);
        
        result.sort(() => 0.5 - Math.random());
        return result.slice(0, count);
    }

    return { generate };
})();
