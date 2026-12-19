# Independent R oracle for a governed Describe Column report, after identical
# filtering/missing/whitespace policy. Run on HQ with a finite numeric fixture:
# Rscript verify-describe-r.R fixture_numeric_col.csv DSC_report.csv 10
args <- commandArgs(trailingOnly=TRUE)
if (length(args) < 2L) stop("Usage: Rscript verify-describe-r.R numeric_col.csv report.csv [trimPercent]")
x <- read.csv(args[1], check.names=FALSE, fileEncoding="UTF-8-BOM", colClasses="numeric", na.strings="", strip.white=FALSE)[[1]]
x <- x[is.finite(x)]
if (!length(x)) stop("Fixture must have at least one eligible finite numeric value")
report <- read.csv(args[2], stringsAsFactors=FALSE, check.names=FALSE, colClasses="character")
trim <- if(length(args)>=3) as.numeric(args[3])/100 else 0.1
get <- function(name, section="Numeric") {
  hit <- report[report$Section==section & report$Statistic==name,]
  if(nrow(hit)!=1) stop(paste("Missing or duplicated statistic:",name))
  as.numeric(hit$Value)
}
check <- function(name, expected, section="Numeric") {
  actual <- get(name,section)
  if(!isTRUE(all.equal(actual,as.numeric(expected),tolerance=1e-9,check.attributes=FALSE))) stop(paste(name, actual, expected))
}
check("Mean",mean(x)); check("Median / Q2",median(x)); check("Sum",sum(x))
check("First quartile (Q1)",quantile(x,.25,type=7)); check("Third quartile (Q3)",quantile(x,.75,type=7))
check("Sample variance",var(x)); check("Sample standard deviation",sd(x)); check("Standard error",sd(x)/sqrt(length(x)))
check("Trimmed mean",mean(x,trim=trim)); check("Raw MAD",mad(x,constant=1)); check("Scaled MAD",mad(x))
box <- boxplot.stats(x,coef=1.5)$stats
check("Lower Tukey hinge",box[2],"Box plot"); check("Upper Tukey hinge",box[4],"Box plot")
check("Lower whisker",box[1],"Box plot"); check("Upper whisker",box[5],"Box plot")
if(requireNamespace("psych",quietly=TRUE)&&length(x)>=4&&sd(x)>0){
 d <- psych::describe(x,type=2,trim=trim,fast=FALSE)
 check("Adjusted skewness (type 2)",d$skew); check("Adjusted excess kurtosis (type 2)",d$kurtosis)
} else message("psych comparison skipped (not installed or insufficient dispersion/sample)")
cat("PASS: independent R descriptive-statistics oracle\n")
