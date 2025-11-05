
export const speak = (verb: {infinitive: string, pastSimple: string, pastParticiple: string}) => {
  if (!('speechSynthesis' in window)) {
    alert('Sorry, your browser does not support text-to-speech.');
    return;
  }

  const synth = window.speechSynthesis;
  // Cancel any previous speech
  synth.cancel();

  const toSpeak = [verb.infinitive, verb.pastSimple.split('/')[0], verb.pastParticiple];

  const voices = synth.getVoices();
  const ukVoice = voices.find(voice => voice.lang.includes('en-GB'));
  
  toSpeak.forEach(text => {
    const utterance = new SpeechSynthesisUtterance(text);
    if (ukVoice) {
      utterance.voice = ukVoice;
    }
    utterance.rate = 0.9;
    utterance.pitch = 1;
    synth.speak(utterance);
  });
};
