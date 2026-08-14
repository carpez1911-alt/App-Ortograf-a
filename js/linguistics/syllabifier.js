// syllabifier.js
window.Syllabifier = (function() {
    const V = '[aáeéiíoóuúüAÁEÉIÍOÓUÚÜ]';
    const C = '[bcdfghjklmnñpqrstvwxyz01234BCDFGHJKLMNÑPQRSTVWXYZ]'; 

    function preProcess(w) {
        return w.replace(/ch/gi, '0')
                .replace(/ll/gi, '1')
                .replace(/rr/gi, '2')
                .replace(/qu(?=[eéiíEÉIÍ])/gi, '3')
                .replace(/gu(?=[eéiíEÉIÍ])/gi, '4');
    }

    function postProcess(w) {
        return w.replace(/0/g, 'ch').replace(/1/g, 'll').replace(/2/g, 'rr').replace(/3/g, 'qu').replace(/4/g, 'gu')
                .replace(/0/gi, 'Ch').replace(/1/gi, 'Ll').replace(/2/gi, 'Rr').replace(/3/gi, 'Qu').replace(/4/gi, 'Gu');
    }

    function syllabify(word) {
        if (!word) return { syllables: [], stressedIndex: -1, stressedSyllable: '', type: '' };
        let original = word;
        
        // y as vowel at the end
        let modified = word.replace(/y$/i, 'i');
        modified = preProcess(modified);
        
        let s = modified;

        // 1. Hiatus separation
        s = s.replace(/([aáeéoóAÁEÉOÓ])(h?)([aáeéoóAÁEÉOÓ])/gi, "$1-$2$3");
        s = s.replace(/([aáeéoóAÁEÉOÓ])(h?)([aáeéoóAÁEÉOÓ])/gi, "$1-$2$3");
        s = s.replace(/([aáeéoóAÁEÉOÓ])(h?)([íúÍÚ])/gi, "$1-$2$3");
        s = s.replace(/([íúÍÚ])(h?)([aáeéoóAÁEÉOÓ])/gi, "$1-$2$3");
        s = s.replace(/([iíIÍ])(h?)([iíIÍ])/gi, "$1-$2$3");
        s = s.replace(/([uúUÚ])(h?)([uúUÚ])/gi, "$1-$2$3");

        // 2. Consonant separation
        s = s.replace(new RegExp(`(${V})(${C})(?=${V})`, 'gi'), "$1-$2");
        
        s = s.replace(new RegExp(`(${V})(${C})(${C})(?=${V})`, 'gi'), (m, v1, c1, c2) => {
            const cluster = (c1 + c2).toLowerCase();
            if (['pr','pl','br','bl','fr','fl','tr','dr','cr','cl','gr','gl'].includes(cluster)) {
                return `${v1}-${c1}${c2}`;
            }
            return `${v1}${c1}-${c2}`;
        });
        
        s = s.replace(new RegExp(`(${V})(${C})(${C})(${C})(?=${V})`, 'gi'), (m, v1, c1, c2, c3) => {
            const cluster = (c2 + c3).toLowerCase();
            if (['pr','pl','br','bl','fr','fl','tr','dr','cr','cl','gr','gl'].includes(cluster)) {
                return `${v1}${c1}-${c2}${c3}`;
            }
            return `${v1}${c1}${c2}-${c3}`;
        });

        s = s.replace(new RegExp(`(${V})(${C})(${C})(${C})(${C})(?=${V})`, 'gi'), "$1$2$3-$4$5");

        let syllables = s.split('-').map(postProcess);
        
        // Restore 'y' at the end
        if (word.toLowerCase().endsWith('y')) {
            syllables[syllables.length - 1] = syllables[syllables.length - 1].slice(0, -1) + word.slice(-1);
        }

        // 3. Stress detection
        let stressedIndex = -1;
        let type = '';

        for (let i = 0; i < syllables.length; i++) {
            if (/[áéíóúÁÉÍÓÚ]/.test(syllables[i])) {
                stressedIndex = i;
                break;
            }
        }

        if (stressedIndex === -1) {
            if (/[nsaeiou]$/i.test(original) && !original.toLowerCase().endsWith('y')) {
                stressedIndex = syllables.length > 1 ? syllables.length - 2 : 0; 
            } else {
                stressedIndex = syllables.length - 1; 
            }
        }

        const fromEnd = syllables.length - 1 - stressedIndex;
        if (fromEnd === 0) type = 'Aguda';
        else if (fromEnd === 1) type = 'Grave';
        else if (fromEnd === 2) type = 'Esdrújula';
        else type = 'Sobresdrújula';

        return {
            syllables: syllables,
            stressedIndex: stressedIndex,
            stressedSyllable: syllables[stressedIndex],
            type: type
        };
    }

    return { syllabify };
})();
