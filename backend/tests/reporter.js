export default async function* reporter(source) {
  let pass = 0;
  let fail = 0;
  for await (const { type, data } of source) {
    if (type === "test:pass") {
      pass++;
      yield `PASS  ${data.name}\n`;
    } else if (type === "test:fail") {
      fail++;
      const error = data.details.error;
      yield `FAIL  ${data.name}\n      ${error.cause?.message ?? error.message}\n`;
    }
  }
  yield `\nTổng: ${pass + fail} | PASS: ${pass} | FAIL: ${fail}\n`;
}