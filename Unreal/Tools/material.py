import unreal as u
lib=u.MaterialEditingLibrary
if not u.EditorAssetLibrary.does_asset_exist('/Game/Materials/M_Rush'):
    m=u.AssetToolsHelpers.get_asset_tools().create_asset('M_Rush','/Game/Materials',u.Material,u.MaterialFactoryNew())
    m.set_editor_property('two_sided',True)
    m.set_editor_property('fully_rough',True)
    m.set_editor_property('used_with_instanced_static_meshes',True)
    def node(t,x,y): return lib.create_material_expression(m,t,x,y)
    color=node(u.MaterialExpressionVertexColor,-720,0)
    tint=node(u.MaterialExpressionVectorParameter,-720,200)
    tint.set_editor_property('parameter_name','Tint')
    tint.set_editor_property('default_value',u.LinearColor(1,1,1,1))
    base=node(u.MaterialExpressionMultiply,-450,0)
    lib.connect_material_expressions(color,'',base,'A')
    lib.connect_material_expressions(tint,'',base,'B')
    lib.connect_material_property(base,'',u.MaterialProperty.MP_BASE_COLOR)
    glow=node(u.MaterialExpressionMultiply,-210,140)
    glow.set_editor_property('const_b',0.32)
    lib.connect_material_expressions(base,'',glow,'A')
    lib.connect_material_property(glow,'',u.MaterialProperty.MP_EMISSIVE_COLOR)
    lib.recompile_material(m)
    assert u.EditorAssetLibrary.save_loaded_asset(m)

else:
    m=u.EditorAssetLibrary.load_asset('/Game/Materials/M_Rush')
    if not (m.get_editor_property('used_with_instanced_static_meshes') and m.get_editor_property('fully_rough')):
        m.set_editor_property('used_with_instanced_static_meshes',True)
        m.set_editor_property('fully_rough',True)
        lib.recompile_material(m)
        assert u.EditorAssetLibrary.save_loaded_asset(m)
