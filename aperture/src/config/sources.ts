// Re-export the shared source-domain config so UI imports stay local to src/.
// The single source of truth lives in shared/sources.ts.
export {
  SOURCE_DOMAINS,
  DEFAULT_CATEGORY_IDS,
  labelForCategory,
  type SourceDomain,
} from '../../shared/sources.ts';
