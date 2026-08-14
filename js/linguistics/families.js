// families.js
window.WordFamilies = (function() {
    const families = {
        'tierra': ['terreno', 'aterrizar', 'enterrar', 'subterráneo', 'tierrita', 'terrestre'],
        'agua': ['acuático', 'aguacero', 'paraguas', 'aguafiestas', 'agüita', 'desagüe'],
        'flor': ['florero', 'floristería', 'florecer', 'floral', 'desflorar'],
        'pan': ['panadero', 'panadería', 'empanada', 'panecillo', 'apanado'],
        'luz': ['luces', 'lucero', 'iluminar', 'relucir', 'deslumbrar'],
        'sol': ['soleado', 'solar', 'parasol', 'girasol', 'insolación']
    };

    function getRoot(word) {
        word = word.toLowerCase();
        for (let root in families) {
            if (root === word || families[root].includes(word)) {
                return root;
            }
        }
        return null;
    }

    return {
        getFamily: function(rootWord) {
            return families[rootWord.toLowerCase()] || [];
        },
        getRoot: getRoot,
        areSameFamily: function(word1, word2) {
            const root1 = getRoot(word1);
            const root2 = getRoot(word2);
            return root1 && root2 && root1 === root2;
        }
    };
})();
