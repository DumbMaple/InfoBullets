const tokenRegex = (token) => new RegExp(`\\b${token}(?:s|es|d|ed|ing)?\\b`, 'i');
const reg = tokenRegex('movie');
console.log('movie matches movies:', reg.test('latest movies release'));
console.log('movie matches movie:', reg.test('watch this movie'));
console.log('movie does NOT match removed:', reg.test('tax was removed'));
console.log('movie does NOT match movement:', reg.test('peace movement'));

