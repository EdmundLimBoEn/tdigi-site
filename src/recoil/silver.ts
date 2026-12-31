import silver from './silver.glsl?raw'
import fluid from './fluid.glsl?raw'
import chrome from './chrome.glsl?raw'

export default silver.replace('// CHROME', chrome.trimEnd()).replace('// FLUID', fluid.trimEnd())
