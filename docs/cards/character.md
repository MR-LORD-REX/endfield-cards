# Endfield character build cards and showcases

Generate a shareable **Arknights: Endfield character build card** from a player's existing operator data. Each showcase brings together artwork, stats, skills, weapon, essence, equipment, and talents. Choose from four templates and export the image from Python.

## Create a character showcase in Python

```python
result = await cards.character_card(
    skport_id, name="Zhuang Fangyi", template=1
)
result.card.save("output/character.png")
build = result.model
```

Choose one of `char_id`, localized `name`, or zero-based `index`. If you omit all selectors, the first returned operator is selected. Use opaque IDs from [Profile](profile.md) `.info.characters`; IDs are specific to the player's account.

`full=True` fetches full character details. `showcase_only=True` restricts public index selection to the exposed showcase. For your own account, pass `token=owner_token` and optionally `role` instead of a public ID; `showcase_only` applies only to public requests.

The result contains a `CharacterBuild` in `.model`; `.info` is `None`. White weapon capsules show confirmed base levels and yellow capsules show confirmed essence bonuses. Combat talent capsules represent observed talent levels.

Use `art=` for [custom artwork](../guides/artwork.md). `details=True` appends supplementary build records.

## Related Endfield cards

Use a [profile card](profile.md) to find a player's showcased characters, a [build comparison card](compare.md) to compare the same operator across accounts, or an [all-character roster card](roster.md) for your authenticated collection. The [gallery](../gallery.md) shows examples of every implemented template.

## Template 1

![Arknights Endfield character build showcase — template 1](../../examples/output/character/1.png)

## Template 2

![Arknights Endfield character build showcase — template 2](../../examples/output/character/2.png)

## Template 3

![Arknights Endfield character build showcase — template 3](../../examples/output/character/3.png)

## Template 4

![Arknights Endfield character build showcase — template 4](../../examples/output/character/4.png)
