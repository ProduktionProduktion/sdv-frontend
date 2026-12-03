import { gql } from '@apollo/client';
import * as BLOCKS from '../wp-blocks';
import { LayoutSettingsFragment } from './LayoutSettings';

const blocks = Object.values(BLOCKS).filter((block) => block?.fragments);

const allFragments = blocks
  .map(({ fragments }) => fragments.entry)
  .reduce((acc, doc) => gql`${acc}${doc}`);

const blockSelections = blocks
  .map(({ fragments: { fragmentName, acfName, acfSlug } }) => `
      ... on ${acfName} {
        ${acfSlug} {
          ...${fragmentName}
        }
      }`
  )
.join('');

// Core text blocks live inside the Text module (backend Init::TEXT_BLOCKS) and are rendered as HTML.
// core/list-item is left out: its HTML is part of the parent list's renderedHtml.
const coreTextSelections = ['CoreParagraph', 'CoreHeading', 'CoreList', 'CoreQuote']
  .map((type) => `
      ... on ${type} {
        renderedHtml
      }`)
  .join('');

export const BlockEditorFragment = gql`
  ${allFragments}
  ${LayoutSettingsFragment}

  fragment BlockEditorFragment on NodeWithEditorBlocks {
    editorBlocks(flat: true) {
      __typename
      name
      clientId
      parentClientId
      ...LayoutSettings
      ${blockSelections}
      ${coreTextSelections}
    }
  }
`;
