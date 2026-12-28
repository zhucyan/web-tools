// 仅加载转换入口，避免浏览器构建引入 Node.js 文件读取模块。
import { InputData, jsonInputForTargetLanguage } from 'quicktype-core/dist/esm/input/Inputs.js'
import { quicktypeMultiFileSync } from 'quicktype-core/dist/esm/Run.js'

export function convert(input: string, name: string, mode: 'interface' | 'type') {
  const root = name.trim() || 'Root'
  if (!/^[\p{ID_Start}_$][\p{ID_Continue}$]*$/u.test(root)) {
    throw new Error('类型名不能以数字开头，也不能包含空格或连字符')
  }

  const json = jsonInputForTargetLanguage('typescript')
  json.addSourceSync({ name: root, samples: [input] })
  const inputData = new InputData()
  inputData.addInput(json)

  const files = quicktypeMultiFileSync({
    inputData,
    lang: 'typescript',
    indentation: '  ',
    // 只生成声明，不对 JSON 中的字符串进行运行时转换。
    inferDateTimes: false,
    inferIntegerStrings: false,
    inferBooleanStrings: false,
    inferEnums: false,
    rendererOptions: {
      'just-types': true,
      'prefer-types': mode === 'type',
      'prefer-unknown': true,
    },
  })
  const output = files.values().next().value
  if (!output) throw new Error('未生成 TypeScript 声明')
  // quicktype 对根级基本类型默认不添加 export。
  return output.lines.join('\n').trim().replace(/^type /, 'export type ')
}
