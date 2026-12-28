import { areaList } from '@vant/area-data'

const { province_list, city_list, county_list } = areaList
// 区划包还包含街道、园区和统计专用代码，仅选用常规县级代码作为测试样本。
export const regions = Object.entries(county_list)
  .filter(([code, name]) => {
    const suffix = Number(code.slice(4))
    return code < '660000' && !['320112', '321150', '460417'].includes(code)
      && ((suffix > 0 && suffix < 60 && /[区县旗市]$/.test(name)) ||
          (suffix >= 81 && suffix <= 89 && name.endsWith('市')))
  })
  .map(([code, name]) => {
    const province = province_list[code.slice(0, 2) + '0000']
    const city = city_list[code.slice(0, 4) + '00']
    const label = [province, city !== province && city, name].filter(Boolean).join(' · ')
    return { value: code, label: label + ' (' + code + ')' }
  })

// GB 11643—1999，前 17 位的加权和用于确定最后一位。
const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
export function checksum(body: string) {
  const sum = weights.reduce((total, weight, i) => total + Number(body[i]) * weight, 0)
  return '10X98765432'[sum % 11]!
}

function random(limit: number) {
  return Math.floor(Math.random() * limit)
}

function randomBirthday() {
  const start = Date.UTC(1970, 0, 1)
  const end = Date.UTC(2006, 0, 1)
  return new Date(start + random(end - start)).toISOString().slice(0, 10)
}

export function generate(count: number, region: string | null, date: string | null, sex: string) {
  // 同一批次不重复抽取顺序码，即便指定同一地区和日期也不会重复。
  const pool = Array.from({ length: 999 }, (_, i) => i + 1)
    .filter(n => sex === 'all' || (n % 2 ? 'male' : 'female') === sex)
  const fixed = regions.find(item => item.value === region)
  return Array.from({ length: count }, () => {
    const area = fixed ?? regions[random(regions.length)]!
    const birthday = date || randomBirthday()
    const sequence = pool.splice(random(pool.length), 1)[0]!
    const body = area.value + birthday.replaceAll('-', '') + String(sequence).padStart(3, '0')
    return { number: body + checksum(body), area: area.label, birthday, sex: sequence % 2 ? '男' : '女' }
  })
}
