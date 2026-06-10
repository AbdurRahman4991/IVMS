IF COL_LENGTH('dbo.PrcPurchaseOrders', 'TermsAndConditions') IS NULL
BEGIN
    ALTER TABLE dbo.PrcPurchaseOrders ADD TermsAndConditions VARCHAR(MAX) NULL;
END;

IF COL_LENGTH('dbo.PrcPurchaseOrders', 'TopContent') IS NULL
BEGIN
    ALTER TABLE dbo.PrcPurchaseOrders ADD TopContent VARCHAR(MAX) NULL;
END;

IF COL_LENGTH('dbo.PrcPurchaseOrders', 'BottomContent') IS NULL
BEGIN
    ALTER TABLE dbo.PrcPurchaseOrders ADD BottomContent VARCHAR(MAX) NULL;
END;

IF COL_LENGTH('dbo.PrcPurchaseOrders', 'SignatureContent') IS NULL
BEGIN
    ALTER TABLE dbo.PrcPurchaseOrders ADD SignatureContent NVARCHAR(MAX) NULL;
END;

IF COL_LENGTH('dbo.PrcPurchaseOrders', 'EnclosureContent') IS NULL
BEGIN
    ALTER TABLE dbo.PrcPurchaseOrders ADD EnclosureContent NVARCHAR(MAX) NULL;
END;
