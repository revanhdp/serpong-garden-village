import article from './article'
import author from './author'
import category from './category'
import homePage from './homePage'
import project from './project'
import seo from './seo'
import siteSettings from './siteSettings'
import unitType from './unitType'
import {objectTypes} from './objects'

export const schemaTypes = [
  siteSettings,
  homePage,
  project,
  unitType,
  article,
  author,
  category,
  seo,
  ...objectTypes,
]
