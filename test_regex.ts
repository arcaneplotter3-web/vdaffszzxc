const text = `
Q1. The major contributor is
A) Main
B) Acc

Essay Q2
Define something
Answer:
Because of reasons

Question 3:
What is the answer?
A) X
B) Y
`;

const regex = /(?:(?:Essay\s*)?Q(?:uestion)?\s*|(?:^|\n))(\d+)[\.\:]?\s*(.*?)(?=(?:(?:Essay\s*)?Q(?:uestion)?\s*|(?:^|\n))\d+[\.\:]?|$)/gis;
let match;
while ((match = regex.exec(text)) !== null) {
  console.log("NUM:", match[1]);
  console.log("BLOCK:", match[2].trim());
}
