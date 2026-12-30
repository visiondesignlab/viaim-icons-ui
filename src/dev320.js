// Adapted geometries use the bundled Kubai renderers. All references belong to snapshot 8b1f0e97.
const sourceIndex = new Map();
for (const row of DEV320.sources) {
  for (const id of row.keys) {
    if (!sourceIndex.has(id)) sourceIndex.set(id, []);
    sourceIndex.get(id).push(row);
  }
}
function isCommonIcon(icon) {
  return icon.libraryGroup ? icon.libraryGroup === 'common' : COMMON.includes(icon);
}
const currentCatalog = new Map([...BUSINESS,...COMMON].map(icon => [icon.id, icon]));
for (const [id, def] of Object.entries({...DEV320.icons,...DEV320.extra})) {
  let icon = currentCatalog.get(id);
  const isOriginalBusiness = BUSINESS.includes(icon);
  if (!icon) {
    icon = {id, name:def.name, category:def.category};
    if (def.group === 'business') BUSINESS.push(icon);
    else COMMON.push(icon);
  }
  icon.libraryGroup = isOriginalBusiness ? 'business' : def.group;
  icon.sourceRows = sourceIndex.get(id) || [];
  icon.category ||= def.category;
  icon.dev320 = def;
  icon.data = glyphs.get(id);
  if (!icon.data) throw Error('Missing 24 px drawing: '+id);
}

const allIcons = [...BUSINESS, ...COMMON].filter(icon => icon.dev320);
