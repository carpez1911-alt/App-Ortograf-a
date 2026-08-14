// evaluator.js
window.OrthoEvaluator = (function() {
    function normalizeCase(str) {
        return str.toLowerCase().trim();
    }

    function evaluate(userAnswer, correctAnswer, exerciseType, ruleId) {
        const user = normalizeCase(userAnswer);
        const correct = normalizeCase(correctAnswer);
        
        let isCorrect = user === correct;
        let errorType = null;
        let errorDetail = null;
        let explanation = "";
        let severity = "minor";

        if (!isCorrect) {
            severity = "critical";
            const userNoTilde = user.replace(/[áéíóúü]/g, c => 'aeiouu'['áéíóúü'.indexOf(c)]);
            const correctNoTilde = correct.replace(/[áéíóúü]/g, c => 'aeiouu'['áéíóúü'.indexOf(c)]);
            
            if (userNoTilde === correctNoTilde) {
                errorType = 'tilde';
                errorDetail = 'Error de acentuación';
                explanation = `Te ha faltado o sobrado una tilde. La forma correcta es "${correctAnswer}". Revisa las reglas de acentuación.`;
            } 
            else if (user.replace(/b/g, 'v') === correct.replace(/b/g, 'v')) {
                errorType = 'consonant';
                errorDetail = 'Confusión B/V';
                explanation = `Has confundido la B con la V o viceversa. La palabra correcta se escribe así: "${correctAnswer}".`;
            }
            else if (user.replace(/g/g, 'j') === correct.replace(/g/g, 'j')) {
                errorType = 'consonant';
                errorDetail = 'Confusión G/J';
                explanation = `Has usado G en lugar de J, o viceversa. Presta atención: se escribe "${correctAnswer}".`;
            }
            else if (user.replace(/[scz]/g, 's') === correct.replace(/[scz]/g, 's')) {
                errorType = 'consonant';
                errorDetail = 'Confusión C/S/Z';
                explanation = `Hay un error en el uso de C, S o Z. La escritura correcta es "${correctAnswer}".`;
            }
            else if (user.replace(/^h/g, '').replace(/h/g, '') === correct.replace(/^h/g, '').replace(/h/g, '')) {
                errorType = 'consonant';
                errorDetail = 'Uso de la H';
                explanation = `Tienes un error con la letra muda H (te faltó o la pusiste donde no iba). Recuerda: se escribe "${correctAnswer}".`;
            }
            else if (user.replace(/ll/g, 'y') === correct.replace(/ll/g, 'y')) {
                errorType = 'consonant';
                errorDetail = 'Confusión LL/Y';
                explanation = `Has confundido la LL con la Y o viceversa. La forma correcta es "${correctAnswer}".`;
            }
            else if (user.replace(/m/g, 'n') === correct.replace(/m/g, 'n')) {
                errorType = 'consonant';
                errorDetail = 'Confusión M/N';
                explanation = `Recuerda las reglas de la M antes de P y B, o N antes de V. La palabra correcta es "${correctAnswer}".`;
            }
            else {
                errorType = 'general';
                errorDetail = 'Error ortográfico general';
                explanation = `No has escrito bien la palabra. Presta atención a cada letra: "${correctAnswer}".`;
            }
        }

        return {
            isCorrect,
            errorType,
            errorDetail,
            explanation,
            ruleViolated: isCorrect ? null : ruleId,
            severity
        };
    }

    return { evaluate };
})();
