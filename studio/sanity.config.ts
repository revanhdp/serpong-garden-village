import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'sgv',

  projectId: 'nw4i9fgg',
  dataset: 'production',

  plugins: [structureTool(), visionTool()],

  document: {
    singletons: ['siteSettings', 'homePage'],
  },

  schema: {
    types: schemaTypes,
  },
})
