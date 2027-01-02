import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'sgv',

  projectId: 'nw4i9fgg',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Konten situs')
          .items([
            S.listItem().title('Kontak sales').singleton('siteSettings'),
            S.listItem().title('Galeri video').singleton('homePage'),
            S.documentTypeListItem('project')
              .title('Lokasi kawasan')
              .child(
                S.documentTypeList('project')
                  .title('Lokasi kawasan')
                  .filter('_type == "project" && slug.current == "serpong-garden-village"')
                  .initialValueTemplates([]),
              ),
            S.documentTypeListItem('unitType')
              .title('Tipe unit')
              .child(S.documentTypeList('unitType').title('Tipe unit').initialValueTemplates([])),
          ]),
    }),
  ],

  document: {
    singletons: ['siteSettings', 'homePage'],
    newDocumentOptions: () => [],
  },

  schema: {
    types: schemaTypes,
  },
})
