IF OBJECT_ID('dbo.ReportFilterSources', 'U') IS NOT NULL
BEGIN
    MERGE dbo.ReportFilterSources AS target
    USING (VALUES
        ('Supplier Type Store', 'supplier-type-list', 'useSupplierTypeStore', 'fetchSupplierTypes', '/api/v1/supplier-types', 'id', 'name'),
        ('Supplier Store', 'supplier-list', 'useSupplierStore', 'fetchSuppliers', '/api/v1/inv-suppliers', 'id', 'name'),
        ('Category Store', 'category-list', 'useCategoryStore', 'fetchCategories', '/api/v1/item-categories', 'id', 'name'),
        ('Group / Item Group Store', 'group-list', 'useGroupStore', 'fetchGroups', '/api/v1/inv-item-groups', 'id', 'name'),
        ('Unit Store', 'unit-list', 'useUnitStore', 'fetchUnits', '/api/v1/inv-units', 'id', 'name'),
        ('Type / Style Store', 'type-style-list', 'useTypeStyleStore', 'fetchTypeStyles', '/api/v1/inv-item-styles', 'id', 'name'),
        ('Size Store', 'size-list', 'useSizeStore', 'fetchSizes', '/api/v1/inv-item-sizes', 'id', 'name'),
        ('Brand Store', 'brand-list', 'useBrandStore', 'fetchBrands', '/api/v1/inv-item-brands', 'id', 'name'),
        ('Model Store', 'model-list', 'useModelStore', 'fetchModels', '/api/v1/inv-item-models', 'id', 'name'),
        ('Grade Store', 'grade-list', 'useGradeStore', 'fetchGrades', '/api/v1/inv-item-grades', 'id', 'name'),
        ('Color Store', 'color-list', 'useColorStore', 'fetchColors', '/api/v1/inv-item-colors', 'id', 'name'),
        ('Origin Store', 'origin-list', 'useOriginStore', 'fetchOrigins', '/api/v1/inv-item-origins', 'id', 'name'),
        ('Warehouse Store', 'warehouse-list', 'useWarehouseStore', 'fetchWarehouses', '/api/v1/inv-warehouses', 'id', 'name'),
        ('Rack Store', 'rack-list', 'useRackStore', 'fetchRacks', '/api/v1/inv-racks', 'id', 'name'),
        ('Batch Store', 'batch-list', 'useBatchStore', 'fetchBatches', '/api/v1/inv-batches', 'id', 'name'),
        ('Department Store', 'department-list', 'useDepartmentStore', 'fetchDepartments', '/api/v1/hrm-departments', 'id', 'name'),
        ('Item / Item Name Store', 'item-list', 'useItemStore', 'fetchItems', '/api/v1/inv-items', 'id', 'name'),
        ('PR Doc No Store', 'pr-doc-no-list', 'usePurchaseRequisitionStore', 'fetchApprovedPR', '/api/v1/prc-purchase-orders/approved-pr', 'id', 'refNo')
    ) AS source (SourceName, SourceCode, StoreName, StoreAction, ApiUrl, ValueField, LabelField)
    ON target.SourceCode = source.SourceCode
    WHEN MATCHED THEN
        UPDATE SET
            SourceName = source.SourceName,
            StoreName = source.StoreName,
            StoreAction = source.StoreAction,
            ApiUrl = source.ApiUrl,
            ValueField = source.ValueField,
            LabelField = source.LabelField
    WHEN NOT MATCHED THEN
        INSERT (SourceName, SourceCode, StoreName, StoreAction, ApiUrl, ValueField, LabelField)
        VALUES (source.SourceName, source.SourceCode, source.StoreName, source.StoreAction, source.ApiUrl, source.ValueField, source.LabelField);
END
